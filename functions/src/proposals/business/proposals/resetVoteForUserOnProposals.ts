import { commonsDb } from "../../../commons/db"
import { CommonMembersSubcollection } from "../../../commons/db/commonMembers"
import { db } from "../../../settings"
import { governanceDb } from "../../../governance/db"
import { PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { AssignCircle } from "../../../shared/interfaces/governance/proposals/AssignCircle"
import { Proposal } from "../../../shared/interfaces/proposals/Proposal"
import { genericWhere } from "../../../util/db/genericWhere"
import { CommonError } from "../../../util/errors"
import { generateCirclesBinaryNumber, numberToBinary } from "../../../util/helpers/circlesBinary"
import { ProposalsCollection, proposalsDb } from "../../db"
import { votesSubcollectionDb } from "../../db/votes"

export const resetVoteForUserOnProposals = async (proposalId: string, bin: number) => {
    try {
        let proposalsVotedOn;
        return await db.runTransaction(async transaction => {

            const proposal = await proposalsDb.transactional.get(transaction, proposalId, true) as AssignCircle;
            const common = await commonsDb.transactional.get({ transaction, commonId: proposal.data.args.commonId }, true)

            const commonMember = (await transaction.get(CommonMembersSubcollection(proposal.data.args.commonId)
                .where('userId', '==', proposal.data.args.proposerId))).docs[0]

            const governance = await governanceDb.get({ governanceId: common?.governanceId })


            if (proposal.type !== PROPOSALS.ASSIGN_CIRCLE) throw new CommonError("Wrong proposal type", { proposalId, proposal })
            if (proposal.state !== PROPOSAL_STATE.PASSED) throw new CommonError("Proposal is not in passed state", { proposalId, proposal })

            if (!governance) throw new CommonError("Governance doesnt exist for common", { common, proposal })
            if (!commonMember.exists) throw new CommonError("User is not a member of the common", { common, commonMember, proposal })

            let circleIndex: number;
            const circle = governance.circles.find(({ id }, index) => {
                if (id === proposal.data.args.circle) {
                    circleIndex = index;
                    return true
                }
            })

            if (!circleIndex || !circle) throw new CommonError('circle not found in assign circle proposal, marking as failed', { proposal, governance })

            const commonMemberData = commonMember.data()

            const binaryArray = Array.from(numberToBinary(commonMemberData.circles), Number);

            if (binaryArray[circleIndex]) throw new CommonError('circle already assigned to user', { proposal, commonMemberData, governance })

            const countDownProposals = await genericWhere<Proposal>(ProposalsCollection, { state: PROPOSAL_STATE.COUNTDOWN }, { transaction })

            proposalsVotedOn = await Promise.all(countDownProposals.map(async countdownProposal => {
                if (countdownProposal.id === proposal.id) return;
                const vote = await votesSubcollectionDb.transactional.get({ transaction, proposalId, userId: proposal.data.args.proposerId }, false)
                if (vote) {
                    const { circles: circleBin } = countdownProposal.global.weights.find(({ circles }) => commonMemberData.circles & circles)

                    return { countdownProposal, vote, circleBin }
                }
            }))

            await Promise.all(proposalsVotedOn.map(async ({ countdownProposal, vote, circleBin }) => {
                const prevCircleOutcomeCount = countdownProposal.votes.circles?.[circleBin]?.[vote.outcome];

                await proposalsDb.transactional.update(transaction, countdownProposal.id, {
                    votes: {
                        circles: {
                            [circleBin]: {
                                [vote.outcome]: prevCircleOutcomeCount > 0 ? prevCircleOutcomeCount - 1 : 0
                            }
                        },
                        total: proposal.votes.total - 1 > 0 ? proposal.votes.total - 1 : 0,
                        [vote.outcome]: proposal.votes[vote.outcome] - 1 > 0 ? proposal.votes[vote.outcome] - 1 : 0
                    }
                })
            }))
            binaryArray[circleIndex] = bin

            const newCircleBinary = generateCirclesBinaryNumber(binaryArray);

            return { proposalsVotedOn, newCircleBinary, commonMember }
        })


    } catch (e) {
        logger.error('could not reset votes for user due to proposal', { e, proposalId })
    }
}