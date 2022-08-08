import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { governanceDb } from "../../../governance/db";
import { db } from "../../../settings";
import { PROPOSALS } from "../../../shared/enums/governance/PROPOSALS";
import { CommonMember } from "../../../shared/interfaces/commons/CommonMember";
import { AssignCircle } from "../../../shared/interfaces/governance/proposals/AssignCircle";
import { Weight } from "../../../shared/interfaces/governance/proposals/BaseProposal";
import { RemoveCircle } from "../../../shared/interfaces/governance/proposals/RemoveCircle";
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex";
import { OmittedConstantProposalKeys } from "../../db/proposals";

export const calculateTotalMembersWithVotingRights = async (proposal: OmittedConstantProposalKeys, commonId: string, commonMembers?: CommonMember[]) => {
    return await db.runTransaction(async transaction => {
        const governance = await governanceDb.transactional.get({ commonId, transaction });

        const commonMembersRef = commonMembers || await CommonMembersSubcollectionDb.transactional.getMany({ commonId, transaction });

        let proposalWeights: Weight[];

        if (proposal.type === PROPOSALS.ASSIGN_CIRCLE || proposal.type === PROPOSALS.REMOVE_CIRCLE) {
            const castedProposal = proposal as AssignCircle | RemoveCircle;
            const { circleIndex } = findGovCircleWithIndex(governance.circles, castedProposal.data.args.circleId)
            proposalWeights = governance.proposals[proposal.type][circleIndex].global.weights
        } else {
            proposalWeights = governance.proposals[proposal.type].global.weights
        }

        return commonMembersRef.reduce((accumulated, commonMember) => {
            if (proposalWeights.find(({ circles }) => commonMember.circles & circles)) return accumulated + 1
            return accumulated
        }, 0)
    })
}
