import { firestore } from 'firebase-admin';

import { Proposal } from '../../../shared/interfaces/proposals/Proposal';
import { MODERATION_FLAGS } from '../../../shared/enums/MODERATION_FLAGS';
import { ArgumentError } from '../../../util/errors';
import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';


export const isExpired = async (proposal: Proposal, state: PROPOSAL_STATE.DISCUSSION | PROPOSAL_STATE.VOTING) => {
  if (!proposal) throw new ArgumentError('proposal', proposal);

  if (state !== PROPOSAL_STATE.VOTING && state !== PROPOSAL_STATE.DISCUSSION) return true

  const { moderation, createdAt, data: { votingExpiresOn, discussionExpiresOn } } = proposal;

  const now = firestore.Timestamp.now()?.toDate();

  // If the proposal changed from hidden to visible, we start the countdown from the time it was changed to visible and not 
  const startTime = (
    moderation?.flag
    && (moderation?.flag !== MODERATION_FLAGS.reported)
  ) ? moderation?.updatedAt?.toDate().getTime()
    : createdAt?.toDate().getTime();

  let originalEndTime;

  if (state === PROPOSAL_STATE.VOTING) originalEndTime = votingExpiresOn?.toDate().getTime()
  else if (state === PROPOSAL_STATE.DISCUSSION) originalEndTime = discussionExpiresOn?.toDate().getTime()

  const expiration = startTime ? new Date(startTime + originalEndTime) : new Date(originalEndTime);

  return (expiration < now);
};
