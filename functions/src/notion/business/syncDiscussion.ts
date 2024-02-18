/* eslint-disable import/no-internal-modules */
import { Client, isFullPage } from "@notionhq/client";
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
  DbOperationConfig,
  DbOperationType,
  TransactionManagerOperationConfig,
  isDefined,
  updateOperation,
  whereOperation,
} from "../../util";
import { env } from "../../shared/configs";
import type {
  CreatePageParameters,
  PageObjectResponse,
} from "@notionhq/client/build/src/api-endpoints";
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

    const commonProperties = await getCommonProperties({
      client: notion,
      databaseId: integration.databaseId,
      discussion,
      commonId,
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
      ...commonProperties,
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

export async function getCommonProperties(args: {
  client: Client;
  databaseId: string;
  discussion: Discussion;
  commonId: string;
}) {
  const dbConfig: DbOperationConfig = {
    type: DbOperationType.NonAtomic,
  };
  const { databaseId, discussion } = args;
  const commonNotionPageTuples: [string, string][] = [];
  for (const [commonId, notion] of Object.entries(
    discussion.notionByCommon || {}
  )) {
    if (commonId === args.commonId) continue;
    commonNotionPageTuples.push([commonId, notion.pageId]);
  }
  const [database, otherDiscussionNotionPages] = await Promise.all([
    args.client.databases.retrieve({
      database_id: databaseId,
    }),
    Promise.all(
      commonNotionPageTuples.map(async ([commonId, pageId]) => {
        const [integration, integrationSecret] = await Promise.all([
          commonNotionIntegrationDb.get({ id: commonId }, false, dbConfig),
          commonNotionIntegrationSecretDb.get(
            { id: commonId },
            false,
            dbConfig
          ),
        ]);
        if (!integration || !integrationSecret) return;
        const notion = new Client({
          auth: integrationSecret.token,
        });
        const page = await notion.pages.retrieve({ page_id: pageId });
        if (!isFullPage(page)) return;
        return {
          commonId,
          page,
        };
      })
    ).then((results) => results.filter(isDefined)),
  ]);
  const excludedPropertyTypes: PageObjectResponse["properties"][string]["type"][] =
    [
      "unique_id",
      "created_by",
      "created_time",
      "last_edited_by",
      "last_edited_time",
      "relation",
      "rollup",
      "people",
      "formula",
    ];
  const excludedPropertyNames = ["Common", "Description", "Title"];

  // Find all the properties that are common to all the pages.
  const commonProperties = Object.entries(database.properties).reduce(
    (acc, [propertyName, propertyConfig]) => {
      for (const { page } of otherDiscussionNotionPages) {
        const targetProperty = page.properties[propertyName];
        if (
          !targetProperty ||
          targetProperty.type !== propertyConfig.type ||
          excludedPropertyTypes.includes(propertyConfig.type) ||
          excludedPropertyNames.includes(propertyName) ||
          acc[propertyName]
        ) {
          continue;
        }

        if (
          targetProperty.type === "status" &&
          propertyConfig.type === "status"
        ) {
          if (!targetProperty.status) {
            acc[propertyName] = {
              type: "status",
              status: targetProperty.status,
            };
          } else if (
            propertyConfig.status.options.some(
              (option) =>
                targetProperty.status?.name &&
                option.name === targetProperty.status.name
            )
          ) {
            acc[propertyName] = {
              type: "status",
              status: {
                name: targetProperty.status.name,
                color: targetProperty.status.color,
              },
            };
          }
        } else if (
          targetProperty.type === "select" &&
          propertyConfig.type === "select"
        ) {
          if (!targetProperty.select) {
            acc[propertyName] = {
              type: "select",
              select: targetProperty.select,
            };
          } else if (
            propertyConfig.select.options.some(
              (option) =>
                targetProperty.select?.name &&
                option.name === targetProperty.select.name
            )
          ) {
            acc[propertyName] = {
              type: "select",
              select: {
                name: targetProperty.select.name,
                color: targetProperty.select.color,
              },
            };
          }
        } else if (
          targetProperty.type === "multi_select" &&
          propertyConfig.type === "multi_select"
        ) {
          if (!targetProperty.multi_select) {
            acc[propertyName] = {
              type: "multi_select",
              multi_select: targetProperty.multi_select,
            };
          } else if (
            propertyConfig.multi_select.options.every(
              (option) =>
                targetProperty.multi_select?.some(
                  (selected) => selected.name === option.name
                )
            )
          ) {
            acc[propertyName] = {
              type: "multi_select",
              multi_select: targetProperty.multi_select,
            };
          }
        } else {
          acc[propertyName] = targetProperty;
        }
        // @ts-expect-error id is not in the create type but it is in the response
        delete acc[propertyName].id;
      }
      return acc;
    },
    {} as CreatePageParameters["properties"]
  );

  return commonProperties;
}
