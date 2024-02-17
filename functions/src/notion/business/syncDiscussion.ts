/* eslint-disable import/no-internal-modules */
import { Client } from "@notionhq/client";
import { commonNotionIntegrationDb } from "../../commons/db/commonNotionIntegration";
import { commonNotionIntegrationSecretDb } from "../../commons/db/commonNotionIntegrationSecret";
import {
  Common,
  CommonFeedObject,
  Discussion,
  FeedObjectTypes,
  NotionSyncLog,
} from "../../shared/interfaces";
import {
  TransactionManagerOperationConfig,
  updateOperation,
  whereOperation,
} from "../../util";
import { env } from "../../shared/configs";
import type { CreatePageParameters } from "@notionhq/client/build/src/api-endpoints";
import { notionSyncLogDb } from "../db";
import { v4 } from "uuid";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { CommonFeedSubcollection } from "../../commons/db/commonFeed/CommonFeedSubcollection";
import {
  RichTextItemRequest,
  commonRichTextToRichText,
} from "../utils/notionRichText";

export const syncDiscussionToNotion = async (
  {
    discussion,
    common,
    feedObject,
  }: {
    discussion: Discussion;
    common: Common;
    feedObject?: CommonFeedObject;
  },
  dbConfig: TransactionManagerOperationConfig
) => {
  if (!common.notion) return;
  const commonId = common.id;
  const integration = await commonNotionIntegrationDb.get(
    { id: commonId },
    false,
    dbConfig
  );
  if (!integration) return;

  let status: "success" | "error";
  let resultError: string | undefined = undefined;
  const syncLog = await notionSyncLogDb.get(
    {
      commonId,
      discussionId: discussion.id,
      pageId: discussion.notionByCommon?.[commonId]?.pageId,
      dbConfig,
    },
    false,
    dbConfig
  );
  let notionPageId = syncLog?.notionPageId;
  try {
    const integrationSecret = await commonNotionIntegrationSecretDb.get(
      { id: commonId },
      false,
      dbConfig
    );
    if (!integrationSecret) {
      throw new Error("Integration secret not found");
    }
    const notion = new Client({
      auth: integrationSecret.token,
    });

    let description: RichTextItemRequest = [];
    try {
      const parsedMessage = JSON.parse(discussion.message);
      if (Array.isArray(parsedMessage)) {
        description = commonRichTextToRichText(parsedMessage);
      }
    } catch (err) {
      logger.error("Failed to parse discussion message", err);
      // do nothing
    }

    if (!feedObject) {
      feedObject = await commonFeedDb.get(
        {
          commonId,
          id: discussion.id,
          type: FeedObjectTypes.Discussion,
        },
        false,
        dbConfig
      );
    }

    if (!feedObject) {
      feedObject = (
        await whereOperation(
          dbConfig,
          CommonFeedSubcollection(commonId)
            .where("data.discussionId", "==", discussion.id)
            .where("isDeleted", "==", false)
        )
      ).docs[0]?.data();
    }

    if (!feedObject) {
      throw new Error("Feed object not found");
    }

    const properties: CreatePageParameters["properties"] = {
      Common: {
        type: "url",
        url: `${env.endpoints.appDomain}/commons/${commonId}?item=${feedObject.id}`,
      },
      Description: {
        type: "rich_text",
        rich_text: description,
      },
      Title: {
        type: "title",
        title: [
          {
            type: "text",
            text: {
              content: discussion.title,
            },
          },
        ],
      },
    };

    if (syncLog?.notionPageId) {
      await notion.pages.update({
        page_id: syncLog.notionPageId,
        properties,
        archived: feedObject.isDeleted,
      });
      if (feedObject.isDeleted) {
        await updateOperation(
          dbConfig,
          discussionCollection.doc(discussion.id),
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          //@ts-ignore
          {
            [`notionByCommon.${commonId}`]: FieldValue.delete(),
          }
        );
      }
    } else {
      const pageResponse = await notion.pages.create({
        parent: {
          type: "database_id",
          database_id: integration.databaseId,
        },
        properties,
      });
      notionPageId = pageResponse.id;
      // @ts-expect-error dynamic key
      await updateOperation(dbConfig, discussionCollection.doc(discussion.id), {
        [`notionByCommon.${commonId}`]: {
          pageId: notionPageId,
          disabled: false,
        },
      });
    }

    status = "success";
  } catch (err) {
    if (err instanceof Error) {
      resultError = err.message;
    }
    status = "error";
  }

  const now = Timestamp.now();
  const outgoingSync: NotionSyncLog["outgoingSync"] = {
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
        title: discussion.title,
        notionPageId,
        discussionId: discussion.id,
        outgoingSync: {
          ...outgoingSync,
          lastSuccessfulSyncAt:
            syncLog.outgoingSync?.lastSuccessfulSyncAt ||
            outgoingSync.lastSuccessfulSyncAt,
        },
      },
      dbConfig
    );
  } else {
    await notionSyncLogDb.add(
      {
        commonId,
        id: v4(),
      },
      {
        title: discussion.title,
        discussionId: discussion.id,
        notionPageId,
        outgoingSync,
      },
      dbConfig
    );
  }
};
