/* eslint-disable import/no-internal-modules */
import { AnyTransactionOperationConfig, CommonError } from "../../util";
import { SetupNotionIntegrationPayload } from "../../shared/schemas";
import { commonNotionIntegrationDb } from "../db/commonNotionIntegration";
import { Client, isFullDatabase } from "@notionhq/client";
import { validateDatabaseProperties } from "../../notion/business/validateDatabaseProperties";
import type { GetDatabaseResponse } from "@notionhq/client/build/src/api-endpoints";
import { commonsDb } from "../db/common";
import { richTextToPlainText } from "../../notion/utils/notionRichText";
import { commonNotionIntegrationSecretDb } from "../db/commonNotionIntegrationSecret";

export const setupNotionIntegration = async (
  payload: SetupNotionIntegrationPayload,
  dbConfig: AnyTransactionOperationConfig
) => {
  const { token, databaseId, commonId } = payload;

  const integration = await commonNotionIntegrationDb.get(
    { id: commonId },
    false,
    dbConfig
  );

  if (integration) {
    throw new CommonError("Notion integration already exists");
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
        title: "",
      },
    },
    commonId,
    undefined,
    dbConfig
  );
};

export const setupAndValidateNotionIntegration = async (
  payload: SetupNotionIntegrationPayload,
  dbConfig: AnyTransactionOperationConfig
) => {
  const { token, databaseId, commonId } = payload;

  const integration = await commonNotionIntegrationDb.get(
    { id: commonId },
    false,
    dbConfig
  );

  if (integration) {
    throw new CommonError("Notion integration already exists");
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

  const [isValidDb, invalidProperties] = validateDatabaseProperties(
    database.properties
  );

  if (!isValidDb) {
    throw new CommonError("Invalid database properties", {
      invalidProperties,
    });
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

  let title = "";
  if (isFullDatabase(database)) {
    title = richTextToPlainText(database.title);
  }

  await commonsDb.update(
    {
      spaceType: "database",
      notion: {
        databaseId,
        title,
      },
    },
    commonId,
    undefined,
    dbConfig
  );
};
