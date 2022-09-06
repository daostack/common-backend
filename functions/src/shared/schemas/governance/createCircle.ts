import { InferType, array, string, object, boolean, ObjectSchema } from "yup";
import { PROPOSALS } from "../../enums/governance/PROPOSALS";
import { basicArgsProposal } from "./basicArgsProposal";
import { circle } from "./governanceTemplate/circles";
import {
    assignCircleProposalDefinition,
    removeCircleProposalDefinition,
    globalProposalRules,
    weightById,
    allowedProposals,
    AssignCircleProposalDefinition,
    RemoveCircleProposalDefinition,
    circleIds
} from "./governanceTemplate/proposals";


const WeightsByIds = (proposal: ObjectSchema<AssignCircleProposalDefinition | RemoveCircleProposalDefinition>) => proposal.shape({
    global: globalProposalRules.shape({
        weights: array().of(weightById).min(1).required(),
    })
})

export const createCircleArgs = basicArgsProposal.shape({

    circleDefinition: circle.shape({
        assignProposalDefinition: WeightsByIds(assignCircleProposalDefinition).default(undefined).optional(),
        removeProposalDefinition: WeightsByIds(removeCircleProposalDefinition).default(undefined).optional(),

        allowedProposals: allowedProposals.shape({
            [PROPOSALS.ASSIGN_CIRCLE]: circleIds,
            [PROPOSALS.REMOVE_CIRCLE]: circleIds,
        }).required()
    }).required(),

    existingCircleChanges: array().of(object({
        id: string().uuid().required(),
        allowedAssignProposal: boolean().required(),
        allowedRemoveProposal: boolean().required(),
        assignProposalWeights: boolean().required(),
        removeProposalWeights: boolean().required()
    })).max(32).default([]),

    includeInProposals: array().of(string().oneOf(Object.values(PROPOSALS)).defined()).default([]).required()

}).noUnknown(true)

export type CreateCircleArgs = InferType<typeof createCircleArgs>
