import { proposalsDb } from "../../db"
import { PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { CommonError } from "../../../util/errors"
import { Proposal } from "../../../shared/interfaces/proposals/Proposal"
import { firestore } from "firebase-admin"

const relativeOutcomePercentage = (
    weight: number,
    outcomeCount: number,
    totalVotesForWeight: number) => {
    if (totalVotesForWeight === 0) return 0
    return (weight * outcomeCount) / totalVotesForWeight
}

export const countVotes = async (proposal: Proposal, transaction: firestore.Transaction) => {
    const {
        state,
        votes: { circles },
        global: { weights }
    } = proposal

    if (state !== PROPOSAL_STATE.COUNTDOWN) throw new CommonError("Unable to process vote for finalized proposal", { proposal })

    let weightedAbstained = 0,
        weightedApproved = 0,
        weightedRejected = 0;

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

        weightedApproved =
            weightedApproved + relativeOutcomePercentage(value, approvedVotes, totalVotesForWeight)

        weightedAbstained =
            weightedAbstained + relativeOutcomePercentage(value, abstainedVotes, totalVotesForWeight)

        weightedRejected =
            weightedRejected + relativeOutcomePercentage(value, rejectedVotes, totalVotesForWeight)
    })

    await proposalsDb.transactional.update(transaction, proposal.id, { votes: { weightedAbstained, weightedApproved, weightedRejected } })
}