import * as functions from 'firebase-functions';
import { COLLECTIONS, COMMON_REGISTERED, EVENT_TYPES, RUNTIME_OPTIONS, VPC_CONNECTOR } from '../../shared';
import { createEvent } from '../../util';

export const onCommonWhitelisted = functions.runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).firestore
  .document(`/${COLLECTIONS.Commons}/{id}`)
  .onUpdate(async (update) => {
    const prevCommon = update.before.data();
    const currCommon = update.after.data();

    if (
      (currCommon.register === COMMON_REGISTERED.REGISTERED)
      && (currCommon.register !== prevCommon.register)
    ) {
      await createEvent({
        userId: currCommon.metadata.founderId,
        objectId: currCommon.id,
        type: EVENT_TYPES.COMMON_WHITELISTED,
      });
    }
  });
