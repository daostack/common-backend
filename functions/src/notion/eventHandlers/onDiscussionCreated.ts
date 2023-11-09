import { EVENT_TYPES } from "../../shared/enums";
import { discussionDb } from "../../discussion/db";
import { IEvent } from "../../shared/interfaces";
import { commonNotionIntegrationDb } from "../../commons/db/commonNotionIntegration";
import { DbOperationType, createEvent } from "../../util";
import { Client, isFullPage } from "@notionhq/client";
import { userDb } from "../../users/db";
import { getUserDisplayName } from "../../util/user";
import { notionPageDb } from "../db";
import { getPageFromResponse } from "../utils/notionPage";
import { richTextToPlainText as commonRichTextToPlainText } from "../../discussion/business/discussionMessage/utils/textExtractor";

export const onDiscussionCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.DISCUSSION_CREATED }
) => {
  if (!event.objectId) return;
  const discussion = await discussionDb.unsafe_getDiscussion(
    event.objectId,
    false
  );
  if (!discussion || discussion.notion) return;

  const dbConfig = { type: DbOperationType.NonAtomic } as const;
  const integration = await commonNotionIntegrationDb.get(
    { id: discussion.commonId },
    false,
    dbConfig
  );
  if (!integration) return;

  const owner = await userDb.get(discussion.ownerId, true, dbConfig);

  const notion = new Client({
    auth: integration.integrationSecret,
  });

  let description = "";
  try {
    const parsedMessage = JSON.parse(discussion.message);
    if (Array.isArray(parsedMessage)) {
      description = commonRichTextToPlainText(parsedMessage);
    }
  } catch {
    // do nothing
  }
  const pageResponse = await notion.pages.create({
    parent: {
      type: "database_id",
      database_id: integration.databaseId,
    },
    properties: {
      "Common ID": {
        type: "rich_text",
        rich_text: [
          {
            type: "text",
            text: {
              content: discussion.commonId,
            },
          },
        ],
      },
      "Created at": {
        type: "date",
        date: {
          start: discussion.createdAt.toDate().toISOString(),
        },
      },
      Description: {
        type: "rich_text",
        rich_text: [
          {
            type: "text",
            text: {
              content: description,
            },
          },
        ],
      },
      "Created by": {
        type: "rich_text",
        rich_text: [
          {
            type: "text",
            text: {
              content: getUserDisplayName(owner) || "",
            },
          },
        ],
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
    },
  });

  const pageId = pageResponse.id;

  if (!isFullPage(pageResponse)) {
    throw new Error("Notion page creation failed");
  }
  const pageData = await getPageFromResponse(pageResponse);
  await notionPageDb.add(
    { commonId: discussion.commonId, id: pageId },
    {
      ...pageData,
      link: {
        type: "discussion",
        discussionId: discussion.id,
      },
    },
    dbConfig
  );
  await createEvent(
    {
      type: EVENT_TYPES.NOTION_PAGE_CREATED,
      objectIds: [discussion.commonId, pageId],
    },
    dbConfig
  );
};
