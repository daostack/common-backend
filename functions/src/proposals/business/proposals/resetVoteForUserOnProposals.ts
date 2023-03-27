import { PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { Proposal } from "../../../shared/interfaces/proposals/Proposal"
import { genericWhere } from "../../../util/dbutils/genericWhere"
import { proposalsDb } from "../../db/proposals"
import { ProposalsCollection } from '../../db/proposals/ProposalsCollection';
import { votesSubcollectionDb } from "../../db/votes"
import { CommonMember } from "../../../shared/interfaces/commons/CommonMember"
import { Vote } from "../../../shared/interfaces"
import { CirclesMap } from "../../../shared/interfaces/governance/Circles";
import { governanceDb } from "../../../governance/db";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";
import { TransactionManager } from "../../../util/dbutils/TransactionManager";

interface ResetVotes {
    commonId: string,
    proposalId: string
    commonMember: CommonMember
}

export const resetVoteForUserOnProposals = async ({ proposalId, commonId, commonMember }: ResetVotes, manager: TransactionManager) => {

    const countDownProposals = await genericWhere<Proposal>(ProposalsCollection, {
        data: {
            args: {
                commonId
            }
        },
        state: PROPOSAL_STATE.VOTING
    },
        { transaction: manager.transaction }
    )

    const proposalsVotedOn = await Promise.all(countDownProposals.map(async countdownProposal => {

        if (countdownProposal.id === proposalId) return;

        const vote = await votesSubcollectionDb.get({ proposalId: countdownProposal.id, userId: commonMember.userId }, false, manager)

        const governance = await governanceDb.get({ commonId: countdownProposal.data.args.commonId }, true, manager)

        const circlesData = generateCirclesDataForCommonMember(governance.circles, commonMember.circleIds)

        if (vote) {
            const weight = countdownProposal.global.weights.find(({ circles }) => circlesData.circles.bin & circles.bin)

            if (weight) {
                const { circles } = weight
                return { countdownProposal, vote, circles }
            }

            else return

        }
    })) || []


    await Promise.all(proposalsVotedOn.map(async (proposalElement) => {

        if (!proposalElement) return

        const { countdownProposal, vote, circles } = proposalElement

        if (!vote.outcome) return

        const prevCircleOutcomeCount = countdownProposal.votes.circles?.[circles.bin]?.[vote.outcome];

        await proposalsDb.update(countdownProposal.id, {
            votes: {
                circles: {
                    [circles.bin]: {
                        [vote.outcome]: prevCircleOutcomeCount > 0 ? prevCircleOutcomeCount - 1 : 0
                    }
                },
                total: countdownProposal.votes.total - 1 > 0 ? countdownProposal.votes.total - 1 : 0,
                [vote.outcome]: countdownProposal.votes[vote.outcome] - 1 > 0 ? countdownProposal.votes[vote.outcome] - 1 : 0
            }
        }, manager)
    }))

    return proposalsVotedOn.filter(d => d !== undefined) as {
        countdownProposal: Proposal;
        vote: Vote;
        circles: CirclesMap;
    }[]
}