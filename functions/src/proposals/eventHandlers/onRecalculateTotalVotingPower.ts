import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { db } from "../../settings";
import { EVENT_TYPES, PROPOSAL_STATE } from "../../shared/enums";
import { IEvent, Proposal } from "../../shared/interfaces";
import { DbOperationType, genericWhere } from "../../util/db";
import { calculateTotalMembersWithVotingRights } from "../business/proposals/calculateTotalMembersWithVotingRights";
import { proposalsDb } from "../db/proposals";
import { ProposalsCollection } from "../db/proposals/ProposalsCollection";

export const onRecalculateTotalVotingPower = async (
  event: Omit<IEvent, "type"> & {
    type:
      | EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_COMPLETED
      | EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_COMPLETED
      | EVENT_TYPES.REQUEST_TO_JOIN_COMPLETED
      | EVENT_TYPES.COMMON_MEMBER_ADDED
      | EVENT_TYPES.COMMON_MEMBER_REMOVED
      | EVENT_TYPES.COMMON_GOVERNANCE_UPDATED;
  }
) => {
  const commonId = event.objectId;
  if (!commonId) return;
  const proposals = await genericWhere<Proposal>(ProposalsCollection, {
    state: [PROPOSAL_STATE.VOTING, PROPOSAL_STATE.DISCUSSION],
    data: { args: { commonId: event.objectId } },
  });

  const commonMembers = await CommonMembersSubcollectionDb.getMany(
    { commonId },
    false
  );

  if (!commonMembers?.length) return;

  await Promise.all(
    proposals.map(async (proposal) => {
      const membersWithVotingRight =
        await calculateTotalMembersWithVotingRights(
          proposal,
          proposal.data.args.commonId,
          commonMembers
        );
      const newTotal = membersWithVotingRight.length;
      return await db.runTransaction(async (transaction) => {
        const dbConfig = {
          type: DbOperationType.Transaction,
          transaction,
        } as const;
        await proposalsDb.update(
          proposal.id,
          {
            "votes.totalMembersWithVotingRight": newTotal,
          },
          dbConfig
        );
      });
    })
  );
};
