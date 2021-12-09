import * as functions from 'firebase-functions';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { IEvent } from '../../../shared/interfaces/IEvent';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { onPayoutCreated } from './onPayoutCreated';
import { onPayoutApproved } from './onPayoutApproved';

export const payoutTriggers = functions.firestore
  .document(`/${COLLECTIONS.Events}/{id}`)
  .onCreate(async (snap, context) => {
    const eventObj = snap.data() as IEvent;

    switch (eventObj.type) {
      case EVENT_TYPES.PAYOUT_CREATED:
        await onPayoutCreated(eventObj, context);

        break;

      case EVENT_TYPES.PAYOUT_APPROVED:
        await onPayoutApproved(eventObj, context);

        break;

      default:
        break;
    }
  });