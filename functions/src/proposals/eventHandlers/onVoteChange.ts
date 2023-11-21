import { Timestamp } from "firebase-admin/firestore";
import { commonsDb } from "../../commons/db/common";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { EVENT_TYPES, PROPOSAL_STATE } from "../../shared/enums";
import { IEvent, CalculatedVotes } from "../../shared/interfaces";
import { CommonError } from "../../util/errors";
import { processVote } from "../business";
import { proposalsDb } from "../db/proposals";
import { generateCirclesDataForCommonMember } from "../../commons/business/generateCirclesDataForCommonMember";
import { governanceDb } from "../../governance/db";
import { commonFeedDb } from "../../commons/db/commonFeed";
import {
  DbOperationType,
  getOperation,
  runManagerTransaction,
} from "../../util";
import { VotesSubcollection } from "../db/votes/VotesSubcollection";

/**
 * A vote that is not included in the proposal votes calculation was added.
 * When a vote changes, it is deleted and re-created.
 */
export const onVoteChange = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.PROCESS_VOTE }
) => {
  if (event.objectIds?.length) {
    const [voteId, proposalId] = event.objectIds;

    try {
      await runManagerTransaction(async (manager) => {
        const dbConfig = {
          type: DbOperationType.TransactionManager,
          manager,
        } as const;

        const proposal = await proposalsDb.get(proposalId, true, dbConfig);

        if (proposal.state !== PROPOSAL_STATE.VOTING)
          throw new CommonError(
            "Unable to process vote for finalized proposal",
            { voteId, proposalId }
          );

        const vote = (
          await getOperation(
            dbConfig,
            VotesSubcollection(proposalId).doc(voteId)
          )
        ).data();
        if (!vote) {
          throw new CommonError("Vote not found", { voteId, proposalId });
        }

        const common = await commonsDb.get(
          proposal.data.args.commonId,
          true,
          dbConfig
        );
        const governance = await governanceDb.get(
          { commonId: proposal.data.args.commonId },
          true,
          dbConfig
        );

        const commonMember = await CommonMembersSubcollectionDb.get(
          { userId: vote.voterId, commonId: common.id },
          true
        );

        const circlesData = generateCirclesDataForCommonMember(
          governance.circles,
          commonMember.circleIds
        );

        if (!vote.outcome) return;

        const votes = processVote({
          commonMemberCircles: circlesData.circles.bin,
          proposalWeights: proposal.global.weights,
          proposalVotes: proposal.votes,
          voteOutcome: vote.outcome,
        }) as CalculatedVotes;

        if (votes.total === proposal.votes.totalMembersWithVotingRight) {
          logger.notice(
            "All potential voters voted, setting voting duration to end now",
            { proposal }
          );
          return await proposalsDb.update(
            proposal.id,
            {
              "data.votingExpiresOn": Timestamp.now(),
              votes,
            },
            dbConfig
          );
        }

        const proposalUpdate = await proposalsDb.update(
          proposal.id,
          { votes },
          dbConfig
        );

        try {
          await commonFeedDb.update(
            { updatedAt: proposalUpdate.updatedAt },
            proposal.id,
            proposal.data.args.commonId,
            false,
            dbConfig
          );

          await commonsDb.update(
            {
              lastActivity: proposalUpdate.updatedAt,
            },
            proposal.data.args.commonId,
            true,
            dbConfig
          );
        } catch (e: any) {
          logger.notice("could not update common feed object on vote update", {
            proposalId: proposal.id,
            error: e.message,
          });
        }
      });
    } catch (err) {
      logger.error(
        "An error occurred while doing the process vote transaction",
        err
      );
    }
  }
};
