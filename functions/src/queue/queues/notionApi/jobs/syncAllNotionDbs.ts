import { CommonNotionIntegrationCollection } from "../../../../commons/db/commonNotionIntegration";
import { getAppContext } from "../../../../util";
import { NotionApiJobEnum } from "../constants";

export async function syncAllNotionDbsJobHandle() {
  const integrations = await CommonNotionIntegrationCollection.listDocuments();
  const { queuesManager } = getAppContext();
  await Promise.all(
    integrations.map(async (integration) => {
      return queuesManager.notionApiQueue.add(
        NotionApiJobEnum.SyncNotionDb,
        {
          integrationId: integration.id,
        },
        {
          group: { id: integration.id },
        }
      );
    })
  );
}
