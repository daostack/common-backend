import * as functions from "firebase-functions";
import { createEvent, runTriggerMiddlewares } from "../../util";
import { RUNTIME_OPTIONS } from "../../shared/configs";
import {
  COLLECTIONS,
  COMMON_REGISTERED,
  EVENT_TYPES,
} from "../../shared/enums";

export const onCommonWhitelisted = functions
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.Commons}/{id}`)
  .onUpdate(async (update) =>
    runTriggerMiddlewares(async () => {
      const prevCommon = update.before.data();
      const currCommon = update.after.data();

      if (
        currCommon.register === COMMON_REGISTERED.REGISTERED &&
        currCommon.register !== prevCommon.register
      ) {
        await createEvent({
          userId: currCommon.metadata.founderId,
          objectId: currCommon.id,
          type: EVENT_TYPES.COMMON_WHITELISTED,
        });
      }
    })
  );
