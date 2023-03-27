import { merge } from 'lodash';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';
import { generateCirclesDataForCommonMember } from '../../../commons/business/generateCirclesDataForCommonMember';
import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers';
import { governanceDb } from '../../../governance/db';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { UpdateVote } from '../../../shared/schemas/updateVote';
import { createEvent } from '../../../util/dbutils/eventDbService';
import { CommonError } from '../../../util/errors';
import { proposalsDb } from '../../db/proposals';
import { votesSubcollectionDb } from '../../db/votes';

export const updateVote = async ({ proposalId, outcome, voterId }: UpdateVote, manager: TransactionManager) => {
    const vote = await votesSubcollectionDb.get({
      proposalId, userId: voterId
    }, true, manager)

    const proposal = await proposalsDb.get(proposalId, true, manager)

    const commonMember = await CommonMembersSubcollectionDb.get({
      userId: voterId,
      commonId: proposal.data.args.commonId
    }, true, manager)

    const governance = await governanceDb.get({ commonId: proposal.data.args.commonId }, true, manager);

    const circlesData = generateCirclesDataForCommonMember(governance.circles, commonMember.circleIds)

    const updatedVote = await votesSubcollectionDb.update({
      vote: { outcome },
      proposalId,
      voteId: vote.id
    }, manager);


    const weight = proposal.global.weights.find(({ circles }) => circlesData.circles.bin & circles.bin)

    if (!weight) throw new CommonError("weight not found", proposal);

    if (!vote.outcome) return

    const { circles: circlesMap } = weight;

    const prevCircleOutcomeCount = proposal.votes.circles?.[circlesMap.bin]?.[vote.outcome];

    if (!vote.outcome) return

    await proposalsDb.update(proposal.id, {
      votes: {
        circles: {
          [circlesMap.bin]: {
            [vote.outcome]: prevCircleOutcomeCount > 0 ? prevCircleOutcomeCount - 1 : 0
          }
        },
        total: proposal.votes.total - 1 > 0 ? proposal.votes.total - 1 : 0,
        [vote.outcome]: proposal.votes[vote.outcome] - 1 > 0 ? proposal.votes[vote.outcome] - 1 : 0
      }
    }, manager)

    await createEvent({
      type: EVENT_TYPES.PROCESS_VOTE,
      objectIds: [vote.id, proposalId],
      userId: vote.voterId,
    });

    return merge(vote, updatedVote);
};
