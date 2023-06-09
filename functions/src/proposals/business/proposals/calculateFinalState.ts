import { PROPOSAL_STATE } from "../../../shared/enums";
import { CalculatedVotes, GlobalDefinition } from "../../../shared/interfaces";

interface CalculateFinalStateArgs {
  votes: CalculatedVotes;
  global: GlobalDefinition;
}

export const calculateFinalState = ({
  votes,
  global,
}: CalculateFinalStateArgs) => {
  const {
    weightedApproved,
    weightedRejected,
    total,
    totalMembersWithVotingRight,
    rejected,
    approved,
  } = votes;
  const { maxReject, minApprove, quorum, minApproveUnit, maxRejectUnit } =
    global;

  if (!totalMembersWithVotingRight) return PROPOSAL_STATE.FAILED;

  if (minApprove === 0 && quorum === 0) {
    if (maxReject === 0) return PROPOSAL_STATE.PASSED;
    if (maxRejectUnit === "percent") {
      if (maxReject > 0 && weightedRejected <= maxReject)
        return PROPOSAL_STATE.PASSED;
      if (maxReject > 0 && weightedRejected > maxReject)
        return PROPOSAL_STATE.FAILED;
    } else if (maxRejectUnit === "absolute") {
      if (maxReject > 0 && rejected <= maxReject) return PROPOSAL_STATE.PASSED;
      if (maxReject > 0 && rejected > maxReject) return PROPOSAL_STATE.FAILED;
    }
  }

  let maxRejectPassed = false;
  let minApprovePassed = false;

  if (maxRejectUnit === "percent") {
    if (weightedRejected <= maxReject && weightedRejected < weightedApproved)
      maxRejectPassed = true;
  } else if (maxRejectUnit === "absolute") {
    if (rejected <= maxReject) maxRejectPassed = true;
  }

  if (minApproveUnit === "percent") {
    if (weightedApproved >= minApprove) minApprovePassed = true;
  } else if (minApproveUnit === "absolute") {
    if (approved >= minApprove) minApprovePassed = true;
  }

  if (
    maxRejectPassed &&
    minApprovePassed &&
    total / totalMembersWithVotingRight > quorum / 100
  )
    return PROPOSAL_STATE.PASSED;

  return PROPOSAL_STATE.FAILED;
};
