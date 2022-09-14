import { CalculatedVotes, Weight } from '../../../shared/interfaces/governance/proposals/BaseProposal';
import { VOTE_OUTCOME } from '../../../shared/enums/VOTE_OUTCOME';
import { CommonError } from '../../../util/errors';

interface CountVotesArgs {
    commonMemberCircles: number,
    proposalWeights: Weight[],
    proposalVotes: CalculatedVotes
    voteOutcome: VOTE_OUTCOME
}

export const countVotes = ({ commonMemberCircles, proposalWeights, proposalVotes, voteOutcome }: CountVotesArgs) => {

    const weight = proposalWeights.find(({ circles }) => commonMemberCircles & circles.bin)

    if (weight) {
        const { circles } = weight;

        const prevCircleOutcomeCount = proposalVotes.circles?.[circles.bin]?.[voteOutcome];

        const total = proposalVotes.total + 1
        const voteOutcomeCount = proposalVotes[voteOutcome] + 1

        return {
            ...proposalVotes,
            circles: {
                ...proposalVotes.circles,
                [circles.bin]: {
                    ...proposalVotes.circles?.[circles.bin],
                    [voteOutcome]: prevCircleOutcomeCount ? prevCircleOutcomeCount + 1 : 1
                }
            },
            total,
            [voteOutcome]: voteOutcomeCount
        }
    } else
        throw new CommonError("weight not found!", { commonMemberCircles, proposalWeights, proposalVotes, voteOutcome })

}