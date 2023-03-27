import { CalculatedVotes, Weight } from "../../../shared/interfaces/governance/proposals/BaseProposal"
import { RecursivePartial } from "../../../shared/utils/RecursivePartial"
import { round2Decimal } from "../../../util/round2Decimal"
import { relativeOutcomePercentage } from "./relativeOutcomePercentage"


export const calculateVotesWeight = (
    weights: Weight[],
    votes: RecursivePartial<CalculatedVotes>
) => {

    const { circles } = votes

    let weightedAbstained = 0,
        weightedApproved = 0,
        weightedRejected = 0;

    if (circles) {
        weights.forEach(({ circles: circleGroup, value }) => {
            const approvedVotes = circles[circleGroup.bin]?.approved || 0

            const abstainedVotes = circles[circleGroup.bin]?.abstained || 0

            const rejectedVotes = circles[circleGroup.bin]?.rejected || 0

            const totalVotesForWeight = approvedVotes + abstainedVotes + rejectedVotes

            weightedApproved =
                weightedApproved + round2Decimal(relativeOutcomePercentage(
                    { weight: value, outcomeCount: approvedVotes, totalVotesForWeight }))

            weightedAbstained =
                weightedAbstained + round2Decimal(relativeOutcomePercentage(
                    { weight: value, outcomeCount: abstainedVotes, totalVotesForWeight }))

            weightedRejected =
                weightedRejected + round2Decimal(relativeOutcomePercentage(
                    { weight: value, outcomeCount: rejectedVotes, totalVotesForWeight }))
        })

        return { ...votes, weightedAbstained, weightedApproved, weightedRejected }
    }

    throw new Error('Cannot calcualte weights if circles is undefined');
}