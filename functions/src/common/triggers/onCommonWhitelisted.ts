import * as functions from "firebase-functions";

import { COLLECTIONS } from "../../shared/enums/COLLECTIONS";
import { EVENT_TYPES } from "../../shared/enums/EVENT_TYPES";
import { createEvent } from "../../util/db/eventDbService";
import { ICommon } from "../../shared/interfaces/ICommon";

export const onCommonWhitelisted = functions.firestore
  .document(`/${COLLECTIONS.Commons}/{id}`)
  .onUpdate(async (update) => {
    const prevCommon = update.before.data() as ICommon;
    const currCommon = update.after.data() as ICommon;

    if (
      currCommon.register === "registered" &&
      currCommon.register !== prevCommon.register
    ) {
      await createEvent({
        userId: currCommon.metadata.founderId,
        objectId: currCommon.id,
        type: EVENT_TYPES.COMMON_WHITELISTED,
      });
    }
  });
