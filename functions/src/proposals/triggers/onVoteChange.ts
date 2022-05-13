import * as functions from 'firebase-functions';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { processVote } from '../business';

export const onVoteChange = functions.firestore
  .document(`/${COLLECTIONS.Events}/{id}`)
  .onCreate(async (eventSnap, _context) => {
    const event = eventSnap.data() as IEvent;

    const [voteId, proposalId] = event.objectIds;

    if (event.type === EVENT_TYPES.PROCESS_VOTE) {
      await processVote({ voteId, proposalId });
    }
  });
