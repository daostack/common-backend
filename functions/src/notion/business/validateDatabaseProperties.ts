/* eslint-disable import/no-internal-modules */
import type {
  PageObjectResponse,
  DatabaseObjectResponse,
} from "@notionhq/client/build/src/api-endpoints";
import { mixed, object } from "yup";

type TitleProperty = Extract<
  PageObjectResponse["properties"][string],
  { type: "title" }
>;

type RichTextProperty = Extract<
  PageObjectResponse["properties"][string],
  { type: "rich_text" }
>;

export const pagePropertiesSchema = object({
  Title: mixed<TitleProperty>()
    .test((value) => value?.type === "title")
    .required(),
  Description: mixed<RichTextProperty>()
    .test((value) => value?.type === "rich_text")
    .required(),
});

export function validateDatabaseProperties(
  properties: DatabaseObjectResponse["properties"]
) {
  const invalidProperties: { property: string; reason: string }[] = [];

  if (!properties.Title) {
    invalidProperties.push({
      property: "Title",
      reason: "Missing property",
    });
  } else if (properties.Title.type !== "title") {
    invalidProperties.push({
      property: "Title",
      reason: "Invalid type",
    });
  }

  if (!properties.Description) {
    invalidProperties.push({
      property: "Description",
      reason: "Missing property",
    });
  } else if (properties.Description.type !== "rich_text") {
    invalidProperties.push({
      property: "Description",
      reason: "Invalid type",
    });
  }

  if (!properties["Common ID"]) {
    invalidProperties.push({
      property: "Common ID",
      reason: "Missing property",
    });
  } else if (properties["Common ID"].type !== "rich_text") {
    invalidProperties.push({
      property: "Common ID",
      reason: "Invalid type",
    });
  }

  if (!properties["No ID"]) {
    invalidProperties.push({
      property: "No ID",
      reason: "Missing property",
    });
  } else if (properties["No ID"].type !== "checkbox") {
    invalidProperties.push({
      property: "No ID",
      reason: "Invalid type",
    });
  }

  if (!properties["Created by"]) {
    invalidProperties.push({
      property: "Created by",
      reason: "Missing property",
    });
  } else if (properties["Created by"].type !== "rich_text") {
    invalidProperties.push({
      property: "Created by",
      reason: "Invalid type",
    });
  }

  if (!properties["Created at"]) {
    invalidProperties.push({
      property: "Created at",
      reason: "Missing property",
    });
  } else if (properties["Created at"].type !== "date") {
    invalidProperties.push({
      property: "Created at",
      reason: "Invalid type",
    });
  }

  return [invalidProperties.length === 0, invalidProperties] as const;
}
