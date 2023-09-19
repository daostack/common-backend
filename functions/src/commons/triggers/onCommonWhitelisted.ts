import * as functions from "firebase-functions";
import { createEvent, runTriggerMiddlewares } from "../../util";
import { RUNTIME_OPTIONS, env } from "../../shared/configs";
import {
  COLLECTIONS,
  COMMON_REGISTERED,
  EVENT_TYPES,
} from "../../shared/enums";
import { v5 } from "uuid";

export const onCommonWhitelisted = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.Commons}/{id}`)
  .onUpdate((update, ctx) =>
    runTriggerMiddlewares(async () => {
      const prevCommon = update.before.data();
      const currCommon = update.after.data();

      if (
        currCommon.register === COMMON_REGISTERED.REGISTERED &&
        currCommon.register !== prevCommon.register
      ) {
        await createEvent({
          id: v5(ctx.eventId, "COMMON_UPDATED"),
          userId: currCommon.metadata.founderId,
          objectId: currCommon.id,
          type: EVENT_TYPES.COMMON_WHITELISTED,
        });
      }
    })
  );
