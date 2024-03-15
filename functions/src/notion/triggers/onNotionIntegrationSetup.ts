import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { getAppContext, runTriggerMiddlewares } from "../../util";
import { COLLECTIONS } from "../../shared/enums";
import { NotionApiJobEnum } from "../../queue/queues";

export const onNotionIntegrationSetup = onDocumentCreated(
  {
    document: `/${COLLECTIONS.CommonNotionIntegrations}/{id}`,
  },
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) return;
      const { queuesManager } = getAppContext();
      await queuesManager.notionApiQueue.add(
        NotionApiJobEnum.SyncNotionDb,
        { integrationId: event.data.id },
        { group: { id: event.data.id } }
      );
    })
);
