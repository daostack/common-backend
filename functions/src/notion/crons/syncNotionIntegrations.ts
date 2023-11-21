import { onSchedule } from "firebase-functions/v2/scheduler";
import { CommonNotionIntegrationCollection } from "../../commons/db/commonNotionIntegration";
import { syncNotionDb } from "../business";
import pLimit from "p-limit";

export const syncNotionIntegrations = onSchedule(
  { memory: "512MiB", schedule: "*/1 * * * *" },
  async () => {
    const integrations =
      await CommonNotionIntegrationCollection.listDocuments();
    const limit = pLimit(5);

    await Promise.all(
      integrations.map(async (integration) => {
        await limit(() =>
          syncNotionDb(integration.id).catch((err) => {
            if (
              err instanceof Error &&
              err.message.includes("Lease already taken")
            ) {
              return;
            }
            logger.error("Error syncing notion integration", {
              integrationId: integration.id,
              error: err,
            });
          })
        );
      })
    );
  }
);
