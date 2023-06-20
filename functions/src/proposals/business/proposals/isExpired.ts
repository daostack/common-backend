import { Timestamp } from "firebase-admin/firestore";

import { Proposal } from "../../../shared/interfaces";
import { MODERATION_FLAGS, PROPOSAL_STATE } from "../../../shared/enums";
import { ArgumentError, CommonError } from "../../../util/errors";

export const isExpired = async (
  proposal: Proposal,
  state: PROPOSAL_STATE.DISCUSSION | PROPOSAL_STATE.VOTING
) => {
  if (!proposal) throw new ArgumentError("proposal", proposal);

  if (state !== PROPOSAL_STATE.VOTING && state !== PROPOSAL_STATE.DISCUSSION)
    return true;

  const {
    moderation,
    createdAt,
    data: { votingExpiresOn, discussionExpiresOn },
  } = proposal;

  const now = Timestamp.now()?.toDate();

  // If the proposal changed from hidden to visible, we start the countdown from the time it was changed to visible and not
  const startTime =
    moderation?.flag && moderation?.flag !== MODERATION_FLAGS.reported
      ? moderation?.updatedAt?.toDate().getTime()
      : createdAt?.toDate().getTime();

  let originalEndTime;

  if (state === PROPOSAL_STATE.VOTING && votingExpiresOn)
    originalEndTime = votingExpiresOn.toDate().getTime();
  else if (state === PROPOSAL_STATE.DISCUSSION && discussionExpiresOn)
    originalEndTime = discussionExpiresOn.toDate().getTime();

  if (!originalEndTime)
    throw new CommonError(
      "cannot check expiration if originalEndTime is undefined",
      proposal
    );

  const expiration = startTime
    ? new Date(startTime + originalEndTime)
    : new Date(originalEndTime);

  return expiration < now;
};
