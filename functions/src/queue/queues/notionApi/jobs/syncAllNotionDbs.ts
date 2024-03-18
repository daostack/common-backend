import { FlowProducer } from "@taskforcesh/bullmq-pro";
import { CommonNotionIntegrationCollection } from "../../../../commons/db/commonNotionIntegration";
import { connection } from "../../../config";
import { NotionApiJobEnum } from "../constants";
import { QueuesEnum } from "../../../constants";

export async function syncAllNotionDbsJobHandle() {
  const integrationsSnap = await CommonNotionIntegrationCollection.get();
  const flow = new FlowProducer({ connection });
  await flow.addBulk(
    integrationsSnap.docs.map((integration) => {
      return {
        name: NotionApiJobEnum.SyncNotionDb,
        queueName: QueuesEnum.NOTION_API,
        data: {
          integrationId: integration.id,
          scheduledAt: new Date().toISOString(),
        },
        opts: {
          group: { id: integration.id },
        },
        children: [
          {
            name: NotionApiJobEnum.SyncNotionDb_ProcessPages,
            data: {
              integrationId: integration.id,
            },
            queueName: QueuesEnum.NOTION_API,
            opts: {
              group: { id: integration.id },
            },
            children: [
              {
                name: NotionApiJobEnum.SyncNotionDb_SaveUpdatedPages,
                data: {
                  integrationId: integration.id,
                },
                queueName: QueuesEnum.NOTION_API,
                opts: {
                  group: { id: integration.id },
                },
              },
            ],
          },
        ],
      };
    })
  );
}
