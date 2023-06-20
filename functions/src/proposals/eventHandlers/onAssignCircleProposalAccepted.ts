import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { executeAssignCircleToMemberProposal } from "../business";

export const onAssignCircleProposalAccepted = async (
  event: Omit<IEvent, "type"> & {
    type: EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_ACCEPTED;
  }
) => {
  const proposalId = event.objectId;
  if (!proposalId) return;
  return executeAssignCircleToMemberProposal(proposalId);
};
