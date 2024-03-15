/* eslint-disable import/no-internal-modules */
import { Client, isFullDatabase, isFullPage } from "@notionhq/client";
import type {
  CreatePageParameters,
  GetDatabaseResponse,
  PageObjectResponse,
} from "@notionhq/client/build/src/api-endpoints";
import { Job } from "@taskforcesh/bullmq-pro";
import { boolean, object, string } from "yup";
import { validateDatabaseProperties } from "../../../../notion/business/validateDatabaseProperties";
import { commonNotionIntegrationDb } from "../../../../commons/db/commonNotionIntegration";
import {
  CommonError,
  DbOperationConfig,
  DbOperationType,
  isDefined,
  runManagerTransaction,
} from "../../../../util";
import { commonNotionIntegrationSecretDb } from "../../../../commons/db/commonNotionIntegrationSecret";
import { richTextToPlainText } from "../../../../notion/utils/notionRichText";
import { commonsDb } from "../../../../commons/db/common";
import { Discussion } from "../../../../shared/interfaces";

const jobDataSchema = object({
  token: string().required(),
  databaseId: string().required(),
  commonId: string().required(),
  shouldValidate: boolean().required(),
});

export async function syncDiscussionToNotionJobHandle(job: Job) {
  const { token, databaseId, commonId, shouldValidate } =
    await jobDataSchema.validate(job.data);

  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      type: DbOperationType.TransactionManager,
      manager,
    };
    const integration = await commonNotionIntegrationDb.get(
      { id: commonId },
      false,
      dbConfig
    );

    if (integration) {
      throw new Error("Notion integration already exists");
    }

    const notion = new Client({
      auth: token,
    });

    let database: GetDatabaseResponse;
    try {
      database = await notion.databases.retrieve({
        database_id: databaseId,
      });
    } catch (error) {
      throw new CommonError("Invalid database id", error);
    }

    let properties = {
      title: "",
    };
    if (shouldValidate) {
      const [isValidDb, invalidProperties] = validateDatabaseProperties(
        database.properties
      );

      if (!isValidDb) {
        throw new CommonError("Invalid database properties", {
          invalidProperties,
        });
      }

      if (isFullDatabase(database)) {
        properties.title = richTextToPlainText(database.title);
      }
    }

    await commonNotionIntegrationDb.add(
      commonId,
      {
        databaseId,
        lastSuccessfulSyncAt: null,
      },
      dbConfig
    );

    await commonNotionIntegrationSecretDb.add(
      commonId,
      {
        token,
      },
      dbConfig
    );

    await commonsDb.update(
      {
        spaceType: "database",
        notion: {
          databaseId,
          title: properties.title,
        },
      },
      commonId,
      undefined,
      dbConfig
    );
  });
}

async function getCommonProperties(args: {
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
