import { onDocumentUpdated } from "firebase-functions/v2/firestore";
import { createEvent, runTriggerMiddlewares } from "../../util";
import {
  COLLECTIONS,
  COMMON_REGISTERED,
  EVENT_TYPES,
} from "../../shared/enums";
import { v5 } from "uuid";

export const onCommonWhitelisted = onDocumentUpdated(
  {
    document: `/${COLLECTIONS.Commons}/{id}`,
  },
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) return;
      const prevCommon = event.data.before.data();
      const currCommon = event.data.after.data();

      if (
        currCommon.register === COMMON_REGISTERED.REGISTERED &&
        currCommon.register !== prevCommon.register
      ) {
        await createEvent({
          id: v5(event.id, "COMMON_UPDATED"),
          userId: currCommon.metadata.founderId,
          objectId: currCommon.id,
          type: EVENT_TYPES.COMMON_WHITELISTED,
        });
      }
    })
);
