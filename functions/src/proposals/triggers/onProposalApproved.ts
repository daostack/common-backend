import * as functions from 'firebase-functions';

import { addCommonMemberByProposalId } from '../../commons/business/addCommonMemberByProposalId';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { beginProposalFunding } from '../business';

export const onProposalApproved = functions.firestore
  .document(`/${COLLECTIONS.Events}/{id}`)
  .onCreate(async (eventSnap, _context) => {
    const event = eventSnap.data() as IEvent;

    if (event.type === EVENT_TYPES.REQUEST_TO_JOIN_ACCEPTED) {
      await addCommonMemberByProposalId(event.objectId);
    }

    if (event.type === EVENT_TYPES.FUNDING_REQUEST_ACCEPTED) {
      await beginProposalFunding(event.objectId)
    }
  });
