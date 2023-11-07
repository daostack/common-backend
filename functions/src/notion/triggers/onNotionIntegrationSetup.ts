import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { runTriggerMiddlewares } from "../../util";
import { COLLECTIONS } from "../../shared/enums";
import { syncNotionDb } from "../business";

export const onNotionIntegrationSetup = onDocumentCreated(
  {
    document: `/${COLLECTIONS.CommonNotionIntegrations}/{id}`,
  },
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) return;
      await syncNotionDb(event.data.id);
    })
);
