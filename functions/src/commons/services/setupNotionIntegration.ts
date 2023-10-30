/* eslint-disable import/no-internal-modules */
import { AnyTransactionOperationConfig, CommonError } from "../../util";
import { SetupNotionIntegrationPayload } from "../../shared/schemas";
import { commonNotionIntegrationDb } from "../db/commonNotionIntegration";
import { Client } from "@notionhq/client";
import { validateDatabaseProperties } from "../business/notion/validateDatabaseProperties";
import { GetDatabaseResponse } from "@notionhq/client/build/src/api-endpoints";
import { commonsDb } from "../db/common";

export const setupNotionIntegration = async (
  payload: SetupNotionIntegrationPayload,
  dbConfig: AnyTransactionOperationConfig
) => {
  const { integrationSecret, databaseId, commonId } = payload;

  const common = await commonsDb.get(commonId, true, dbConfig);
  if (common.spaceType !== "database") {
    throw new CommonError("Invalid space type", {
      spaceType: common.spaceType,
    });
  }

  const integration = await commonNotionIntegrationDb.get(
    commonId,
    false,
    dbConfig
  );

  if (integration) {
    throw new CommonError("Notion integration already exists");
  }

  const notion = new Client({
    auth: integrationSecret,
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
      integrationSecret,
      databaseId,
    },
    dbConfig
  );
};
