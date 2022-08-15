import { proposalsDb } from '../../db';
import { votesSubcollectionDb } from '../../db/votes';
import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { CommonError } from '../../../util/errors';
import { commonsDb } from '../../../commons/db';
import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers';
import { countVotes } from './countVotes';
import { db } from '../../../settings';
import { firestore } from 'firebase-admin';

interface ProcessVote {
  voteId: string
  proposalId: string
}

export const processVote = async ({ voteId, proposalId }: ProcessVote) => {

  try {
    await db.runTransaction(async transaction => {
      const proposal = await proposalsDb.transactional.get(transaction, proposalId, true);

      if (proposal.state !== PROPOSAL_STATE.VOTING) throw new CommonError("Unable to process vote for finalized proposal", { voteId, proposalId })

      const vote = await votesSubcollectionDb.transactional.get({ transaction, proposalId, voteId }, true);
      const common = await commonsDb.transactional.get({ transaction, commonId: proposal.data.args.commonId }, true);

      const commonMember = await CommonMembersSubcollectionDb.get({ userId: vote.voterId, commonId: common.id }, true);

      const { circles } = proposal.global.weights.find(({ circles }) => commonMember.circles & circles)

      const prevCircleOutcomeCount = proposal.votes.circles?.[circles]?.[vote.outcome];

      const votes = {
        circles: {
          [circles]: {
            ...proposal.votes.circles?.[circles],
            [vote.outcome]: prevCircleOutcomeCount ? prevCircleOutcomeCount + 1 : 1
          }
        },
        total: proposal.votes.total + 1,
        [vote.outcome]: proposal.votes[vote.outcome] + 1
      }

      await countVotes(proposal, votes, transaction)

      if (votes.total === proposal.votes.totalMembersWithVotingRight) {
        logger.notice('All potential voters voted, setting voting duration to end now', { proposal })
        await proposalsDb.transactional.update(
          transaction,
          proposal.id,
          { data: { votingExpiresOn: firestore.Timestamp.now() } }
        )
      }
    })

  } catch (err) {
    logger.error('An error occurred while doing the process vote transaction', err);
  }
};
