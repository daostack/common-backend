import { commonsDb } from "../../commons/db/common";
import { discussionDb } from "../../discussion/db";
import { syncDiscussionToNotion } from "../../notion/business/syncDiscussion";
import { createSellerDraft } from "../../payments/business/payme/payOut/createSellerDraft";
import { EVENT_TYPES, PROPOSALS, PROPOSAL_STATE } from "../../shared/enums";
import {
  FundsAllocation,
  IEvent,
  MemberAdmittance,
} from "../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../util";
import { finalizeVotingProposal } from "../business";
import { setFollowForEligableVoters } from "../business/proposals/setFollowForEligableVoters";
import { updateCommonProposalCount } from "../business/proposals/updateCommonProposalCount";
import { proposalsDb } from "../db/proposals";

const PROPOSALS_SYNCED_TO_NOTION = [PROPOSALS.SURVEY];

export const onProposalCreated = async (
  event: Omit<IEvent, "type"> & {
    type:
      | EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_CREATED
      | EVENT_TYPES.DELETE_COMMON_PROPOSAL_CREATED
      | EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_CREATED
      | EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_CREATED
      | EVENT_TYPES.FUNDING_REQUEST_CREATED
      | EVENT_TYPES.REQUEST_TO_JOIN_CREATED
      | EVENT_TYPES.SURVEY_CREATED;
  }
) => {
  const proposalId = event.objectId;
  if (!proposalId) return;
  const proposal = await proposalsDb.get(proposalId, true);
  await updateCommonProposalCount(proposal, +1);

  if (proposal.type === PROPOSALS.FUNDS_ALLOCATION) {
    const {
      data: {
        args: { amount },
      },
    } = proposal as FundsAllocation;
    if (amount.amount > 0)
      await createSellerDraft(proposal.data.args.proposerId);
  }
  if (proposal.type === PROPOSALS.MEMBER_ADMITTANCE) {
    const {
      global: { votingDuration, discussionDuration, quorum },
    } = proposal as MemberAdmittance;

    if (votingDuration === 0 && discussionDuration === 0 && quorum === 0) {
      await finalizeVotingProposal(proposal, PROPOSAL_STATE.PASSED);
    } else {
      await setFollowForEligableVoters(proposal);
    }
  }

  if (PROPOSALS_SYNCED_TO_NOTION.includes(proposal.type)) {
    await runManagerTransaction(async (manager) => {
      const dbConfig: DbOperationConfig = {
        manager,
        type: DbOperationType.TransactionManager,
      };
      const discussion = await discussionDb.getDiscussion(
        proposal.discussionId,
        false,
        dbConfig
      );
      if (!discussion) return;
      const common = await commonsDb.get(discussion.commonId, false, dbConfig);
      if (!common?.notion) return;
      await syncDiscussionToNotion({ discussion, common }, dbConfig);
    });
  }
};
