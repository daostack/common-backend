import * as functions from 'firebase-functions';

import { addCommonMemberByProposalId } from '../../commons/business';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';

export const onProposalApproved = functions.firestore
  .document(`/${COLLECTIONS.Events}/{id}`)
  .onCreate(async (eventSnap, _context) => {
    const event = eventSnap.data() as IEvent;

    if (event.type === EVENT_TYPES.REQUEST_TO_JOIN_ACCEPTED) {
      // Add the user as member
      await addCommonMemberByProposalId(event.objectId);
    }
  });
