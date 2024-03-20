import { FlowProducer } from "@taskforcesh/bullmq-pro";
import { CommonNotionIntegrationCollection } from "../../../../commons/db/commonNotionIntegration";
import { connection } from "../../../config";
import { getSyncNotionDbFlowJobConfig } from "./syncNotionDb";

export async function syncAllNotionDbsJobHandle() {
  const integrationsSnap = await CommonNotionIntegrationCollection.get();
  const flow = new FlowProducer({ connection });
  await flow.addBulk(
    integrationsSnap.docs.map((integration) => {
      return getSyncNotionDbFlowJobConfig(integration.id);
    })
  );
}
