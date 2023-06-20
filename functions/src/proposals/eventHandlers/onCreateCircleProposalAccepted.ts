import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { executeCreateCircleProposal } from "../business";

export const onCreateCircleProposalAccepted = async (
  event: Omit<IEvent, "type"> & {
    type: EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_ACCEPTED;
  }
) => {
  const proposalId = event.objectId;
  if (!proposalId) return;
  return executeCreateCircleProposal(proposalId);
};
