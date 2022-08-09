import { proposalsDb } from "../../db"
import { PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { CommonError } from "../../../util/errors"
import { Proposal } from "../../../shared/interfaces/proposals/Proposal"
import { firestore } from "firebase-admin"
import { CalculatedVotes } from "../../../shared/interfaces/governance/proposals/BaseProposal"
import { RecursivePartial } from "../../../shared/utils/RecursivePartial"
import { round2Decimal } from "../../../util/round2Decimal"

const relativeOutcomePercentage = (
    weight: number,
    outcomeCount: number,
    totalVotesForWeight: number) => {
    if (totalVotesForWeight === 0) return 0
    return (weight * outcomeCount) / totalVotesForWeight
}

export const countVotes = async (
    proposal: Proposal,
    votes: RecursivePartial<CalculatedVotes>,
    transaction: firestore.Transaction
) => {
    const {
        state,
        global: { weights }
    } = proposal

    const { circles } = votes

    if (state !== PROPOSAL_STATE.VOTING) throw new CommonError("Unable to process vote for finalized proposal", { proposal })

    let weightedAbstained = 0,
        weightedApproved = 0,
        weightedRejected = 0;

    weights.forEach(({ circles: circleGroup, value }) => {
        const approvedVotes = circles[circleGroup]?.approved || 0

        const abstainedVotes = circles[circleGroup]?.abstained || 0

        const rejectedVotes = circles[circleGroup]?.rejected || 0

        const totalVotesForWeight = approvedVotes + abstainedVotes + rejectedVotes

        weightedApproved =
            weightedApproved + round2Decimal(relativeOutcomePercentage(value, approvedVotes, totalVotesForWeight))

        weightedAbstained =
            weightedAbstained + round2Decimal(relativeOutcomePercentage(value, abstainedVotes, totalVotesForWeight))

        weightedRejected =
            weightedRejected + round2Decimal(relativeOutcomePercentage(value, rejectedVotes, totalVotesForWeight))
    })

    await proposalsDb.transactional.update(transaction, proposal.id, { votes: { ...votes, weightedAbstained, weightedApproved, weightedRejected } })
}