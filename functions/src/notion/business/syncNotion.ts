import {
  DocumentReference,
  FieldValue,
  Timestamp,
} from "firebase-admin/firestore";
import { db } from "../../settings";
import {
  Common,
  CommonNotionIntegration,
  CreateDiscussionPayload,
  NotionPage,
  NotionSyncLog,
} from "../../shared/interfaces";
import { CommonNotionIntegrationCollection } from "../../commons/db/commonNotionIntegration";
import { Client, isFullPage, iteratePaginatedAPI } from "@notionhq/client";
import { notionSyncLogDb } from "../db";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
  updateOperation,
} from "../../util";
import { getPageFromResponse } from "../utils/notionPage";
import { commonNotionIntegrationSecretDb } from "../../commons/db/commonNotionIntegrationSecret";
import { v4 } from "uuid";
import { governanceDb } from "../../governance/db";
import { createDiscussionService } from "../../discussion/services";
import { commonsDb } from "../../commons/db/common";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { RichText as CommonRichText } from "../../discussion/business/discussionMessage/utils/textExtractor";
import { userDb } from "../../users/db";
import { isCommonMember } from "../../commons/business";

const LEASE_TIME = 1000 * 60 * 10; // 10 minutes

async function processSyncWithLease(
  integrationRef: DocumentReference<CommonNotionIntegration>
) {
  return db.runTransaction(async (transaction) => {
    const integrationDoc = await transaction.get(integrationRef);
    const data = integrationDoc.data();

    if (!data) {
      throw new Error("Integration does not exist");
    }

    let leaseExpiresAt = data.syncLease?.expiresAt;
    if (typeof leaseExpiresAt === "number") {
      leaseExpiresAt = Timestamp.fromMillis(leaseExpiresAt);
    }
    if (leaseExpiresAt && Timestamp.now() < leaseExpiresAt) {
      throw new Error("Lease already taken, try later.");
    } else if (data.syncLease?.status === "success") {
      throw new Error("Lease already completed");
    }

    transaction.update(integrationRef, {
      "syncLease.status": "pending",
      "syncLease.expiresAt": Timestamp.fromDate(
        new Date(Date.now() + LEASE_TIME)
      ),
      "syncLease.attempts": (data.syncLease?.attempts || 0) + 1,
    });

    return data;
  });
}

async function completeSyncLease(
  integrationRef: DocumentReference<CommonNotionIntegration>,
  status: "success" | "error",
  didSync?: boolean
) {
  return db.runTransaction(async (transaction) => {
    const integrationDoc = await transaction.get(integrationRef);
    const data = integrationDoc.data();

    if (!data) {
      throw new Error("Integration does not exist");
    }

    if (!data.syncLease) {
      throw new Error("Integration does not have a lease");
    }

    console.log("Completing lease", status);

    transaction.update(integrationRef, {
      syncLease: FieldValue.delete(),
      lastSuccessfulSyncAt:
        status === "success" && didSync ? Timestamp.now() : undefined,
    });
  });
}

export async function syncNotionDb(commonId: string) {
  const integrationRef = CommonNotionIntegrationCollection.doc(commonId);
  const integration = await processSyncWithLease(integrationRef);
  const integrationSecret = await commonNotionIntegrationSecretDb.get(
    { id: commonId },
    true,
    { type: DbOperationType.NonAtomic }
  );
  const common = await commonsDb.get(commonId, true);
  try {
    const notion = new Client({
      auth: integrationSecret.token,
    });
    const now = Timestamp.now();
    let notionAfter = integration.lastSuccessfulSyncAt?.toDate();
    if (notionAfter) {
      // Remove seconds and milliseconds
      notionAfter = new Date(
        notionAfter.getFullYear(),
        notionAfter.getMonth(),
        notionAfter.getDate(),
        notionAfter.getHours(),
        notionAfter.getMinutes()
      );
      // remove 1 second
      notionAfter.setSeconds(notionAfter.getSeconds() - 1);
    }
    let didSync = false;
    for await (const result of iteratePaginatedAPI(notion.databases.query, {
      filter: {
        timestamp: "last_edited_time",
        last_edited_time: {
          after:
            integration.lastSuccessfulSyncAt?.toDate().toISOString() ||
            new Date(0).toISOString(),
        },
      },
      database_id: integration.databaseId,
    })) {
      if (!didSync) {
        didSync = true;
      }
      if (result.object === "database" || !isFullPage(result)) {
        continue;
      }

      await runManagerTransaction(async (manager) => {
        const dbConfig: DbOperationConfig = {
          manager,
          type: DbOperationType.TransactionManager,
        } as const;
        const pageId = result.id;
        const syncLog = await notionSyncLogDb.get(
          { dbConfig, commonId, pageId },
          false,
          dbConfig
        );
        let status: "success" | "error";
        let resultError: string | undefined;
        let pageTitle = "Unknown";
        let discussionId = syncLog?.discussionId;
        try {
          const pageData = await getPageFromResponse(result);
          pageTitle = pageData.title;
          if (!pageTitle) {
            throw new Error("Page title is empty");
          }
          status = "success";
          if (!syncLog || !syncLog.discussionId) {
            const discussion = await createDiscussionFromPage(
              { notion, common, page: { id: pageId, ...pageData } },
              dbConfig
            );
            discussionId = discussion.id;
          } else {
            const discussionDescription: CommonRichText[] = [
              { children: [{ type: "text", text: pageData.description }] },
            ];
            await updateOperation(
              dbConfig,
              discussionCollection.doc(syncLog.discussionId),
              {
                title: pageTitle,
                message: JSON.stringify(discussionDescription),
              }
            );
          }
        } catch (err) {
          status = "error";
          if (err instanceof Error) {
            resultError = err.message;
          }
        }

        const incomingSync: NotionSyncLog["incomingSync"] = {
          status,
          error: resultError,
          lastSyncAt: now,
          ...(status === "success" && {
            lastSuccessfulSyncAt: now,
          }),
        };

        if (syncLog) {
          await notionSyncLogDb.update(
            { commonId, id: syncLog.id },
            {
              title: pageTitle,
              incomingSync: {
                ...incomingSync,
                lastSuccessfulSyncAt:
                  syncLog.incomingSync?.lastSuccessfulSyncAt ||
                  incomingSync.lastSuccessfulSyncAt,
              },
              notionPageId: pageId,
              discussionId,
            },
            dbConfig
          );
        } else {
          await notionSyncLogDb.add(
            { commonId, id: v4() },
            {
              title: pageTitle,
              notionPageId: pageId,
              discussionId,
              incomingSync,
            },
            dbConfig
          );
        }
      });
    }
    await completeSyncLease(integrationRef, "success", didSync);
  } catch (error: any) {
    logger.error("Error completing sync", { message: error.message });
    await completeSyncLease(integrationRef, "error");
  }
}

async function createDiscussionFromPage(
  {
    common,
    page,
    notion,
  }: {
    common: Common;
    page: Omit<NotionPage, "createdAt" | "updatedAt" | "link">;
    notion: Client;
  },
  dbConfig: DbOperationConfig
) {
  const governance = await governanceDb.get(
    { commonId: common.id },
    false,
    dbConfig
  );
  let ownerId = common.founderId;
  try {
    const notionUser = await notion.users.retrieve({ user_id: page.userId });
    if (notionUser.type === "person" && notionUser.person.email) {
      const commonUser = await userDb.getByEmail(notionUser.person.email);
      const canCreateDiscussion = await isCommonMember(
        common.id,
        commonUser.uid,
        false
      );
      if (canCreateDiscussion) {
        ownerId = commonUser.uid;
      }
    }
  } catch (err) {
    // Ignore
  }
  const discussionPayload: CreateDiscussionPayload = {
    ownerId,
    commonId: common.id,
    files: [],
    images: [],
    circleVisibility: governance?.discussions.defaultVisibility
      ? [governance.discussions.defaultVisibility]
      : [],
    title: page.title,
    message: page.description,
    notion: {
      disabled: false,
      pageId: page.id,
    },
  };
  const discussion = await createDiscussionService(discussionPayload, dbConfig);
  return discussion;
}
