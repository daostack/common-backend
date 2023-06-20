import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { deleteCommon } from "../business";

export const onDeleteCommonProposalAccepted = async (
  event: Omit<IEvent, "type"> & {
    type: EVENT_TYPES.DELETE_COMMON_PROPOSAL_ACCEPTED;
  }
) => {
  const proposalId = event.objectId;
  if (!proposalId) return;
  return deleteCommon(proposalId);
};
