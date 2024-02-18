/* eslint-disable import/no-internal-modules */
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints";
import { Timestamp } from "firebase-admin/firestore";
import {
  richTextToCommonRichText,
  richTextToPlainText,
} from "./notionRichText";
import { pagePropertiesSchema } from "../business/validateDatabaseProperties";
import omit from "lodash/omit";

export async function getPageFromResponse(result: PageObjectResponse) {
  const validProperties = await pagePropertiesSchema.validate(
    result.properties
  );
  const title = richTextToPlainText(validProperties.Title.title);
  const description = richTextToPlainText(
    validProperties.Description.rich_text
  );
  const pageData = {
    id: result.id,
    lastEditedTime: Timestamp.fromDate(new Date(result.last_edited_time)),
    createdTime: Timestamp.fromDate(new Date(result.created_time)),
    archived: result.archived,
    title,
    description,
    richDescription: richTextToCommonRichText(
      validProperties.Description.rich_text
    ),
    parent: {
      type: result.parent.type,
      databaseId:
        result.parent.type === "database_id"
          ? result.parent.database_id
          : undefined,
      pageId:
        result.parent.type === "page_id" ? result.parent.page_id : undefined,
      workspace:
        result.parent.type === "workspace"
          ? result.parent.workspace
          : undefined,
      blockId:
        result.parent.type === "block_id" ? result.parent.block_id : undefined,
    },
    url: result.url,
    userId: result.created_by.id,
    properties: omit(result.properties, [
      "Title",
      "Description",
      "Common",
      "Created at",
      "Created by",
      "ID",
    ]),
  };

  return pageData;
}

export type NotionPage = Awaited<ReturnType<typeof getPageFromResponse>>;
