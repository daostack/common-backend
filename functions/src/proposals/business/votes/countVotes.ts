import { CalculatedVotes, Weight } from '../../../shared/interfaces/governance/proposals/BaseProposal';
import { RecursivePartial } from '../../../shared/utils/RecursivePartial';
import { VOTE_OUTCOME } from '../../../shared/enums/VOTE_OUTCOME';

interface CountVotesArgs {
    commonMemberCircles: number,
    proposalWeights: Weight[],
    proposalVotes: RecursivePartial<CalculatedVotes>
    voteOutcome: VOTE_OUTCOME
}

export const countVotes = ({ commonMemberCircles, proposalWeights, proposalVotes, voteOutcome }: CountVotesArgs) => {

    const { circles } = proposalWeights.find(({ circles }) => commonMemberCircles & circles)

    const prevCircleOutcomeCount = proposalVotes.circles?.[circles]?.[voteOutcome];

    return {
        ...proposalVotes,
        circles: {
            ...proposalVotes.circles,
            [circles]: {
                ...proposalVotes.circles?.[circles],
                [voteOutcome]: prevCircleOutcomeCount ? prevCircleOutcomeCount + 1 : 1
            }
        },
        total: proposalVotes.total + 1,
        [voteOutcome]: proposalVotes[voteOutcome] + 1
    }
}