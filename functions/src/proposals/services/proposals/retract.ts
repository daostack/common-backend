import { generateCirclesDataForCommonMember } from '../../../commons/business/generateCirclesDataForCommonMember'
import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers'
import { governanceDb } from '../../../governance/db'
import { PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { Proposal } from '../../../shared/interfaces/proposals/Proposal'
import { proposalsDb } from "../../db/proposals"
import { votesSubcollectionDb } from '../../db/votes'


export const retract = async (proposal: Proposal) => {
    const governance = await governanceDb.get({ commonId: proposal.data.args.commonId }, true)
    const votes = await votesSubcollectionDb.getMany({ proposalId: proposal.id }, false)

    const votedMembers = new Set()
    const notVotedMembers = new Set()

    for await (const vote of votes) {
        if (!vote.outcome) return
        votedMembers.add(vote.voterId)
    }

    const allMembers = await CommonMembersSubcollectionDb.getMany({ commonId: proposal.data.args.commonId }, true)

    await Promise.all(allMembers.map(async member => {
        const circlesData = generateCirclesDataForCommonMember(governance.circles, member.circleIds)

        if (proposal.global.weights.find(({ circles }) => circlesData.circles.bin & circles.bin)) {
            if (votedMembers.has(member.userId)) return
            else {
                notVotedMembers.add(member.userId);
                await votesSubcollectionDb.add({
                    vote: {
                        outcome: null,
                        voterId: member.userId,
                        commonId: proposal.data.args.commonId,
                        proposalId: proposal.id
                    }
                })
            }
        }
    }))

    return await proposalsDb.update(proposal.id, {
        state: PROPOSAL_STATE.RETRACTED,
        votes: { notVoted: notVotedMembers.size }
    })
}
