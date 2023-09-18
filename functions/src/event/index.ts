import { runTriggerMiddlewares } from "../util";
import { IEvent } from "../shared/interfaces";
import { COLLECTIONS } from "../shared/enums";
import { processEvent } from "./processEvent";
import { processEventForEmail } from "../notification/business";
import { notifyEvent } from "../notification/business/notifyEvent";
import { onDocumentCreated } from "firebase-functions/v2/firestore";

export const eventSub = onDocumentCreated(
  `${COLLECTIONS.Events}/{eventId}`,
  (event) =>
    runTriggerMiddlewares(async () => {
      const data = event.data?.data() as IEvent;
      await processEvent(data);
      await processEventForEmail(data);
      await notifyEvent(data);
    })
);
