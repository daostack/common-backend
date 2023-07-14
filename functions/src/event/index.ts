import * as functions from "firebase-functions";

import { runTriggerMiddlewares } from "../util";
import { IEvent } from "../shared/interfaces";
import { COLLECTIONS } from "../shared/enums";
import { RUNTIME_OPTIONS, env } from "../shared/configs";
import { processEvent } from "./processEvent";
import { processEventForEmail } from "../notification/business";
import { notifyEvent } from "../notification/business/notifyEvent";

export const commonEventListeners = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.Events}/{id}`)
  .onCreate((snap) =>
    runTriggerMiddlewares(async () => {
      await processEvent(snap.data() as IEvent);
      await processEventForEmail(snap.data() as IEvent);
      await notifyEvent(snap.data() as IEvent);
    })
  );
