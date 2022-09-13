import { PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { Proposal } from "../../../shared/interfaces/proposals/Proposal"
import { genericWhere } from "../../../util/db/genericWhere"
import { proposalsDb } from "../../db/proposals"
import { ProposalsCollection } from '../../db/proposals/ProposalsCollection';
import { votesSubcollectionDb } from "../../db/votes"
import { CommonMember } from "../../../shared/interfaces/commons/CommonMember"
import { firestore } from "firebase-admin"
import { Vote } from "../../../shared/interfaces"

interface ResetVotes {
    commonId: string,
    proposalId: string
    commonMember: CommonMember,
    transaction: firestore.Transaction
}

export const resetVoteForUserOnProposals = async ({ proposalId, commonId, commonMember, transaction }: ResetVotes) => {

    const countDownProposals = await genericWhere<Proposal>(ProposalsCollection, {
        data: {
            args: {
                commonId
            }
        },
        state: PROPOSAL_STATE.VOTING
    },
        { transaction }
    )

    const proposalsVotedOn = await Promise.all(countDownProposals.map(async countdownProposal => {

        if (countdownProposal.id === proposalId) return;

        const vote = await votesSubcollectionDb.transactional.get({ transaction, proposalId: countdownProposal.id, userId: commonMember.userId }, false)

        if (vote) {
            const weight = countdownProposal.global.weights.find(({ circles }) => commonMember.circles & circles)

            if (weight) {
                const { circles: circleBin } = weight
                return { countdownProposal, vote, circleBin }
            }

            else return

        }
    })) || []


    await Promise.all(proposalsVotedOn.map(async (proposalElement) => {

        if (!proposalElement) return

        const { countdownProposal, vote, circleBin } = proposalElement

        const prevCircleOutcomeCount = countdownProposal.votes.circles?.[circleBin]?.[vote.outcome];

        await proposalsDb.transactional.update(transaction, countdownProposal.id, {
            votes: {
                circles: {
                    [circleBin]: {
                        [vote.outcome]: prevCircleOutcomeCount > 0 ? prevCircleOutcomeCount - 1 : 0
                    }
                },
                total: countdownProposal.votes.total - 1 > 0 ? countdownProposal.votes.total - 1 : 0,
                [vote.outcome]: countdownProposal.votes[vote.outcome] - 1 > 0 ? countdownProposal.votes[vote.outcome] - 1 : 0
            }
        })
    }))

    return proposalsVotedOn.filter(d => d !== undefined) as {
        countdownProposal: Proposal;
        vote: Vote;
        circleBin: number;
    }[]
}