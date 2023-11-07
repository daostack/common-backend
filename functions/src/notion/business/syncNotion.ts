import {
  DocumentReference,
  FieldValue,
  Timestamp,
} from "firebase-admin/firestore";
import { db } from "../../settings";
import {
  BaseEntity,
  CommonNotionIntegration,
  NotionPage,
} from "../../shared/interfaces";
import { CommonNotionIntegrationCollection } from "../../commons/db/commonNotionIntegration";
import { Client, isFullPage, iteratePaginatedAPI } from "@notionhq/client";
import { notionPageDb } from "../db";
import { DbOperationConfig, DbOperationType, createEvent } from "../../util";
import { EVENT_TYPES } from "../../shared/enums";
import { richTextToPlainText } from "../utils/notionRichText";
import { pagePropertiesSchema } from "./validateDatabaseProperties";

const LEASE_TIME = 1000 * 60 * 2; // 2 minutes

async function processSyncWithLease(
  integrationRef: DocumentReference<CommonNotionIntegration>
) {
  return db.runTransaction(async (transaction) => {
    const integrationDoc = await transaction.get(integrationRef);
    const data = integrationDoc.data();

    if (!data) {
      throw new Error("Integration does not exist");
    }

    if (data.syncLease && Timestamp.now() < data.syncLease.expiresAt) {
      throw new Error("Lease already taken, try later.");
    } else if (data.syncLease?.status === "success") {
      throw new Error("Lease already completed");
    }

    transaction.update(integrationRef, {
      "syncLease.status": "pending",
      "syncLease.expiresAt": Timestamp.now().toMillis() + LEASE_TIME,
      "syncLease.attempts": (data.syncLease?.attempts || 0) + 1,
    });

    return data;
  });
}

async function completeSyncLease(
  integrationRef: DocumentReference<CommonNotionIntegration>,
  status: "success" | "error"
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
      lastSuccessfulSyncAt: status === "success" ? Timestamp.now() : undefined,
    });
  });
}

export async function syncNotionDb(commonId: string) {
  const pageDb = notionPageDb(commonId);
  const integrationRef = CommonNotionIntegrationCollection.doc(commonId);
  const integration = await processSyncWithLease(integrationRef);
  try {
    const notion = new Client({
      auth: integration.integrationSecret,
    });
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
      if (result.object === "database" || !isFullPage(result)) {
        continue;
      }

      await db.runTransaction(async (transaction) => {
        const dbConfig: DbOperationConfig = {
          transaction,
          type: DbOperationType.Transaction,
        } as const;
        const pageId = result.id;
        const pageInDb = await pageDb.get(pageId, false, dbConfig);
        if (!result.properties.Title) return;

        const validProperties = await pagePropertiesSchema.validate(
          result.properties
        );
        const title = richTextToPlainText(validProperties.Title.title);
        const description = richTextToPlainText(
          validProperties.Description.rich_text
        );
        const pageData: Omit<NotionPage, keyof BaseEntity> = {
          lastEditedTime: Timestamp.fromDate(new Date(result.last_edited_time)),
          createdTime: Timestamp.fromDate(new Date(result.created_time)),
          archived: result.archived,
          title,
          description,
          parent: {
            type: result.parent.type,
            databaseId:
              result.parent.type === "database_id"
                ? result.parent.database_id
                : undefined,
            pageId:
              result.parent.type === "page_id"
                ? result.parent.page_id
                : undefined,
            workspace:
              result.parent.type === "workspace"
                ? result.parent.workspace
                : undefined,
            blockId:
              result.parent.type === "block_id"
                ? result.parent.block_id
                : undefined,
          },
          url: result.url,
        };
        if (pageInDb) {
          await pageDb.update(result.id, pageData, dbConfig);
          await createEvent(
            {
              type: EVENT_TYPES.NOTION_PAGE_UPDATED,
              objectIds: [commonId, pageId],
            },
            dbConfig
          );
        } else {
          await pageDb.add(pageId, pageData, dbConfig);
          await createEvent(
            {
              type: EVENT_TYPES.NOTION_PAGE_CREATED,
              objectIds: [commonId, pageId],
            },
            dbConfig
          );
        }
      });
    }
    await completeSyncLease(integrationRef, "success");
  } catch (error) {
    logger.error("Error completing sync", error);
    await completeSyncLease(integrationRef, "error");
  }
}
