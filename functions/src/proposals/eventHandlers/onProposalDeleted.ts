import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { updateCommonProposalCount } from "../business/proposals/updateCommonProposalCount";
import { proposalsDb } from "../db/proposals";

export const onProposalDeleted = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.PROPOSAL_DELETED }
) => {
  const proposalId = event.objectId;
  if (!proposalId) return;
  const proposal = await proposalsDb.get(proposalId, true);
  await updateCommonProposalCount(proposal, -1);
};
