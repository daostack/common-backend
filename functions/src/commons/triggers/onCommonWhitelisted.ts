import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../../shared/configs/RUNTIME_OPTIONS';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { COMMON_REGISTERED } from '../../shared/enums/COMMON_REGISTERED';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../util/db/eventDbService';

export const onCommonWhitelisted = functions.region(...regions).runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).firestore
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
