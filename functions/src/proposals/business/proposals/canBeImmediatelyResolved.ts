import { Proposal, ProposalResolutionType } from "../../../shared/interfaces";
import { PROPOSAL_STATE } from "../../../shared/enums";
import { ArgumentError } from "../../../util/errors";
import { calculateProposalVotes } from './calculateVotes';
import { calculateFinalState } from "./calculateFinalState";

export const canBeImmediatelyResolved = async (proposal: Proposal) => {
  if (!proposal) throw new ArgumentError("proposal", proposal);
  if (
    proposal.resolutionType !== ProposalResolutionType.IMMEDIATE ||
    (proposal.state !== PROPOSAL_STATE.VOTING &&
      proposal.state !== PROPOSAL_STATE.DISCUSSION)
  )
    return false;
  
  const { votes} = await calculateProposalVotes(proposal);
  const finalState = calculateFinalState({ votes, global: proposal.global });
  return finalState === PROPOSAL_STATE.PASSED;
};
