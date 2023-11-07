import { onSchedule } from "firebase-functions/v2/scheduler";
import { CommonNotionIntegrationCollection } from "../../commons/db/commonNotionIntegration";
import { syncNotionDb } from "../business";

export const syncNotionIntegrations = onSchedule("*/1 * * * *", async () => {
  const integrations = await CommonNotionIntegrationCollection.listDocuments();

  for (const integration of integrations) {
    await syncNotionDb(integration.id);
  }
});
