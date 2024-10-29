/* eslint-disable import/no-internal-modules */
import { Job } from "@taskforcesh/bullmq-pro";
import { object, string } from "yup";
import { notionPageDb } from "../../../../notion/db/notionPage";
import { Client, isFullPage } from "@notionhq/client";
import { RichText as CommonRichText } from "../../../../discussion/business/discussionMessage/utils/textExtractor";
import {
  AnyTransactionOperationConfig,
  DbOperationConfig,
  DbOperationType,
  getAppContext,
  runManagerTransaction,
  updateOperation,
  whereOperation,
} from "../../../../util";
import { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints";
import { notionSyncLogDb } from "../../../../notion/db";
import {
  NotionPage,
  getPageFromResponse,
} from "../../../../notion/utils/notionPage";
import { db } from "../../../../settings";
import { SUBCOLLECTIONS } from "../../../../shared/enums";
import {
  Common,
  CreateDiscussionPayload,
  NotionSyncLog,
} from "../../../../shared/interfaces";
import { discussionDb } from "../../../../discussion/db";
import { commonFeedDb } from "../../../../commons/db/commonFeed";
import { moveStream } from "../../../../commons/services/moveStream";
import { commonNotionIntegrationSecretDb } from "../../../../commons/db/commonNotionIntegrationSecret";
import { governanceDb } from "../../../../governance/db";
import { userDb } from "../../../../users/db";
import { isCommonMember } from "../../../../commons/business";
import { createDiscussionService } from "../../../../discussion/services";
import { commonsDb } from "../../../../commons/db/common";
import { discussionCollection } from "../../../../discussion/db/discussion/discussionCollection";
import { Timestamp } from "firebase-admin/firestore";
import { v4 } from "uuid";
import { QueuesEnum } from "../../../constants";

const syncNotionPageJobDataSchema = object({
  integrationId: string().required(),
  pageId: string().required(),
});

export async function syncNotionPageJobHandle(job: Job) {
  const { integrationId, pageId } = await syncNotionPageJobDataSchema.validate(
    job.data
  );
  const commonId = integrationId;
  const [common, notionPageObj, integrationSecret] = await Promise.all([
    commonsDb.get(commonId, true),
    notionPageDb.get({ commonId: integrationId, id: pageId }, true, {
      type: DbOperationType.NonAtomic,
    }),
    commonNotionIntegrationSecretDb.get({ id: integrationId }, true, {
      type: DbOperationType.NonAtomic,
    }),
  ]);

  const notion = new Client({
    auth: integrationSecret.token,
  });

  const notionPage = notionPageObj.data as PageObjectResponse;
  if (!isFullPage(notionPage as any)) {
    throw new Error("Not a full page");
  }
  try {
    await runManagerTransaction(async (manager) => {
      const dbConfig: DbOperationConfig = {
        manager,
        type: DbOperationType.TransactionManager,
      } as const;
      const pageId = notionPage.id;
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
        const pageData = await getPageFromResponse(notionPage);
        pageTitle = pageData.title;
        if (!pageTitle) {
          throw new Error("Page title is empty");
        }
        status = "success";
        if (!syncLog || !syncLog.discussionId) {
          const syncLogFromOtherCommon = (
            await whereOperation(
              dbConfig,
              db
                .collectionGroup(SUBCOLLECTIONS.SyncLogs)
                .where("notionPageId", "==", pageId)
            )
          ).docs
            .find((doc) => {
              const logCommonId = doc.ref.parent.parent?.id;
              return commonId !== logCommonId;
            })
            ?.data() as NotionSyncLog | undefined;
          if (syncLogFromOtherCommon?.discussionId) {
            let discussion = await discussionDb.getDiscussion(
              syncLogFromOtherCommon.discussionId,
              false,
              dbConfig
            );
            const feedObject = discussion
              ? await commonFeedDb.get(
                  { commonId: discussion.commonId, id: discussion.id },
                  false,
                  dbConfig
                )
              : undefined;
            if (discussion && feedObject) {
              try {
                await moveStream(
                  {
                    feedObjectId: feedObject.id,
                    sourceCommonId: discussion.commonId,
                    targetCommonId: commonId,
                  },
                  dbConfig
                );
                discussionId = discussion.id;
              } catch (err) {
                // Ignore
              }
            }
          }

          if (!discussionId) {
            const discussion = await createDiscussionFromPage(
              { notion, common, page: pageData },
              dbConfig
            );
            discussionId = discussion.id;
          }
        } else {
          const discussionDescription: CommonRichText[] =
            pageData.richDescription;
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

      const now = Timestamp.now();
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
  } finally {
    await notionPageDb.delete(
      { commonId, id: notionPage.id },
      { type: DbOperationType.NonAtomic }
    );
  }

  if (job.parent) {
    try {
      const { queuesManager } = getAppContext();
      const redisClient = await queuesManager.notionApiQueue.client;
      const completedPages = await redisClient.incr(
        `${QueuesEnum.NOTION_API}_extra:syncNotionDb_${job.parent.id}:completedPages`
      );
      const parentJob = await Job.fromId(
        queuesManager.notionApiQueue,
        job.parent.id
      );
      if (parentJob) {
        const percentComplete = Math.round(
          (Math.min(completedPages, parentJob.data.totalPages) /
            parentJob.data.totalPages) *
            100
        );
        parentJob.updateProgress(
          percentComplete === 100 ? 99 : percentComplete
        );
      }
    } catch (err) {
      console.warn("Failed to update syncNotionPage parent job progress", err);
    }
  }
}

async function createDiscussionFromPage(
  {
    common,
    page,
    notion,
  }: {
    common: Common;
    page: NotionPage;
    notion: Client;
  },
  dbConfig: AnyTransactionOperationConfig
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
    message: JSON.stringify(page.richDescription),
    notion: {
      disabled: false,
      pageId: page.id,
    },
  };
  const discussion = await createDiscussionService(discussionPayload, dbConfig);
  return discussion;
}
