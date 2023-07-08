import * as functions from "firebase-functions";

import { runTriggerMiddlewares } from "../util";
import { IEvent } from "../shared/interfaces";
import { COLLECTIONS } from "../shared/enums";
import { RUNTIME_OPTIONS } from "../shared/configs";
import { processEvent } from "./processEvent";

export const commonEventListeners = functions
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.Events}/{id}`)
  .onCreate((snap) =>
    runTriggerMiddlewares(async () => {
      await processEvent(snap.data() as IEvent);
    })
  );
