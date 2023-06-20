import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { executeRemoveCircleFromMemberProposal } from "../business";

export const onRemoveCircleProposalAccepted = async (
  event: Omit<IEvent, "type"> & {
    type: EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_ACCEPTED;
  }
) => {
  const proposalId = event.objectId;
  if (!proposalId) return;
  return executeRemoveCircleFromMemberProposal(proposalId);
};
