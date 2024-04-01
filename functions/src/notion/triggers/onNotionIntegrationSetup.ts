import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { runTriggerMiddlewares } from "../../util";
import { COLLECTIONS } from "../../shared/enums";
import { connection } from "../../queue/config";
import { FlowProducer } from "@taskforcesh/bullmq-pro";
import { getSyncNotionDbFlowJobConfig } from "../../queue/queues/notionApi/jobs";

export const onNotionIntegrationSetup = onDocumentCreated(
  {
    document: `/${COLLECTIONS.CommonNotionIntegrations}/{id}`,
  },
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) return;
      const flow = new FlowProducer({ connection });
      await flow.add(getSyncNotionDbFlowJobConfig(event.data.id));
    })
);
