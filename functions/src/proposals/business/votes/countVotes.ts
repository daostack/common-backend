import { proposalsDb } from "../../db"
import { PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { CommonError } from "../../../util/errors"

const relativeOutcomePercentage = (
    weight: number,
    outcomeCount: number,
    totalVotesForWeight: number) => {
    if (totalVotesForWeight === 0) return 0
    return (weight * outcomeCount) / totalVotesForWeight
}

export const countVotes = async (proposalId: string) => {
    const {
        state,
        votes: { circles },
        global: { weights }
    } = await proposalsDb.get(proposalId, true)

    if (state !== PROPOSAL_STATE.COUNTDOWN) throw new CommonError("Unable to process vote for finalized proposal", { proposalId })

    let totalWeightedAbstained = 0,
        totalWeightedApproved = 0,
        totalWeightedRejected = 0;

    weights.forEach(({ circles: circleGroup, value }) => {
        const approvedVotes = circleGroup.reduce((prev: number, next) => {
            if (circles[next]?.approved) return prev + circles[next].approved
            else return prev
        }, 0)

        const abstainedVotes = circleGroup.reduce((prev: number, next) => {
            if (circles[next]?.abstained) return prev + circles[next].abstained
            else return prev
        }, 0)

        const rejectedVotes = circleGroup.reduce((prev: number, next) => {
            if (circles[next]?.rejected) return prev + circles[next].rejected
            else return prev
        }, 0)

        const totalVotesForWeight = approvedVotes + abstainedVotes + rejectedVotes

        totalWeightedApproved =
            totalWeightedApproved + relativeOutcomePercentage(value, approvedVotes, totalVotesForWeight)

        totalWeightedAbstained =
            totalWeightedAbstained + relativeOutcomePercentage(value, abstainedVotes, totalVotesForWeight)

        totalWeightedRejected =
            totalWeightedRejected + relativeOutcomePercentage(value, rejectedVotes, totalVotesForWeight)
    })

    await proposalsDb.update(proposalId, { votes: { totalWeightedAbstained, totalWeightedApproved, totalWeightedRejected } })
}