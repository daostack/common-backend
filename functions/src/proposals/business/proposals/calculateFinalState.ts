import { PROPOSAL_STATE, ProposalOutcomeUnit } from "../../../shared/enums";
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
    if (maxRejectUnit === ProposalOutcomeUnit.PERCENT) {
      if (maxReject > 0 && weightedRejected <= maxReject)
        return PROPOSAL_STATE.PASSED;
      if (maxReject > 0 && weightedRejected > maxReject)
        return PROPOSAL_STATE.FAILED;
    } else if (maxRejectUnit === ProposalOutcomeUnit.ABSOLUTE) {
      if (maxReject > 0 && rejected <= maxReject) return PROPOSAL_STATE.PASSED;
      if (maxReject > 0 && rejected > maxReject) return PROPOSAL_STATE.FAILED;
    }
  }

  let maxRejectPassed = false;
  let minApprovePassed = false;

  if (maxRejectUnit === ProposalOutcomeUnit.PERCENT) {
    if (weightedRejected <= maxReject && weightedRejected < weightedApproved)
      maxRejectPassed = true;
  } else if (maxRejectUnit === ProposalOutcomeUnit.ABSOLUTE) {
    if (rejected <= maxReject) maxRejectPassed = true;
  }

  if (minApproveUnit === ProposalOutcomeUnit.PERCENT) {
    if (weightedApproved >= minApprove) minApprovePassed = true;
  } else if (minApproveUnit === ProposalOutcomeUnit.ABSOLUTE) {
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
