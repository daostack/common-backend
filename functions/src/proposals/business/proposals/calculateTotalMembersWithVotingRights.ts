import { TransactionManager } from "../../../util/dbutils/TransactionManager";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { governanceDb } from "../../../governance/db";
import { PROPOSALS } from "../../../shared/enums/governance/PROPOSALS";
import { CommonMember } from "../../../shared/interfaces/commons/CommonMember";
import { AssignCircle } from "../../../shared/interfaces/governance/proposals/AssignCircle";
import { Weight } from "../../../shared/interfaces/governance/proposals/BaseProposal";
import { RemoveCircle } from "../../../shared/interfaces/governance/proposals/RemoveCircle";
import { CommonError } from "../../../util/errors";
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex";
import { OmittedConstantProposalKeys } from "../../db/proposals/add";

export const calculateTotalMembersWithVotingRights = async (
    proposal: OmittedConstantProposalKeys,
    commonId: string,
    commonMembers?: CommonMember[],
    manager?: TransactionManager,
) => {
        const governance = await governanceDb.get({ commonId }, true, manager);

        const { proposals } = governance

        const commonMembersRef = commonMembers || await CommonMembersSubcollectionDb.getMany({ commonId }, true, manager);

        let proposalWeights: Weight[];

        if (proposal.type === PROPOSALS.ASSIGN_CIRCLE || proposal.type === PROPOSALS.REMOVE_CIRCLE) {
            const castedProposal = proposal as AssignCircle | RemoveCircle;

            findGovCircleWithIndex(governance.circles, castedProposal.data.args.circleId)

            const proposalDefinition = proposals[proposal.type]

            if (!proposalDefinition) throw new CommonError("Proposal type is not defined in governance", { proposal, governance })

            const proposalGovDefinition = proposalDefinition[castedProposal.data.args.circleId]

            if (typeof proposalGovDefinition === "undefined")
                throw new CommonError("Proposal type is not defined in governance", { proposal, governance })

            proposalWeights = proposalGovDefinition.global.weights
        } else {
            const proposalDefinition = proposals[proposal.type]

            if (!proposalDefinition) throw new CommonError("Proposal type is not defined in governance", { proposal, governance })

            proposalWeights = proposalDefinition.global.weights
        }

        return commonMembersRef.reduce((accumulated: number, commonMember: CommonMember) => {
            const circlesData = generateCirclesDataForCommonMember(governance.circles, commonMember.circleIds)
            if (proposalWeights.find(({ circles }) => circlesData.circles.bin & circles.bin)) return accumulated + 1
            return accumulated
        }, 0)
    
}
