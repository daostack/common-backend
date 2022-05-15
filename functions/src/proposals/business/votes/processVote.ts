import { db } from '../../../util';
import { proposalsDb } from '../../db';
import { votesSubcollectionDb } from '../../db/votes';
import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { CommonError } from '../../../util/errors';
import { commonsDb } from '../../../commons/db';
import { CommonMembersSubcollection } from '../../../commons/db/commonMembers';

interface ProcessVote {
  voteId: string
  proposalId: string
}

export const processVote = async ({ voteId, proposalId }: ProcessVote) => {
  try {
    await db.runTransaction(
      async (transaction) => {
        const proposal = await proposalsDb.transactional.get(transaction, proposalId, true);

        if (proposal.state !== PROPOSAL_STATE.COUNTDOWN) throw new CommonError("Unable to process vote for finalized proposal", { voteId, proposalId })

        const vote = await votesSubcollectionDb.get({ proposalId, voteId }, true);
        const common = await commonsDb.get(proposal.data.args.commonId);

        const commonMember = (await CommonMembersSubcollection(common.id).doc(vote.voterId).get()).data()

        let circleVotedWith: string

        proposal.global.weights.find(({ circles }) => circles.find(circle => {
          if (commonMember.circles[circle]) {
            circleVotedWith = circle;
            return true
          }
        }))

        const prevCircleOutcomeCount = proposal.votes.circles[circleVotedWith][vote.outcome];

        await proposalsDb.transactional.update(
          transaction,
          proposalId,
          {
            votes: {
              circles: {
                [circleVotedWith]: {
                  [vote.outcome]: prevCircleOutcomeCount + 1 || 1
                }
              }
            }
          }
        )

      }
    );
  } catch (err) {
    logger.error('An error occurred while doing the process vote transaction', err);
  }
};
