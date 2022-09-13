import { PROPOSALS } from '../../shared/enums/governance/PROPOSALS';
import { CircleIndex } from '../../shared/interfaces/governance/Circles';
import {
    GovDefinitionAssignCircle,
    GovDefinitionFundsAllocation,
    GovDefinitionMemberAdmittance,
    GovDefinitionRemoveCircle,
    GovDefinitionSurvey,
    GovDefinitionCreateCircle,
    GovDefinitionDeleteCommon
} from '../../shared/interfaces/governance/proposals';
import {
    AssignCircleProposalDefinition,
    FundsAllocationProposal,
    MemberAdmittanceProposal,
    RemoveCircleProposalDefinition,
    SurveyProposal,
    CreateCircleProposal,
    DeleteCommonProposal
} from '../../shared/schemas/governance/governanceTemplate/proposals';
import { Circles } from '../../shared/schemas/governance/governanceTemplate/circles'
import { circleIndexGuard } from '../../util/circleIndexGuard';
import { ArgumentError } from '../../util/errors';
import { generateCirclesBinaryNumber } from '../../util/helpers/circlesBinary';

type UnformattedProposal =
    MemberAdmittanceProposal |
    FundsAllocationProposal |
    RemoveCircleProposalDefinition |
    AssignCircleProposalDefinition |
    SurveyProposal |
    CreateCircleProposal |
    DeleteCommonProposal

function proposalValidationAndFormat(circles: Circles, unformattedProposal: UnformattedProposal, type: PROPOSALS.REMOVE_CIRCLE): GovDefinitionRemoveCircle
function proposalValidationAndFormat(circles: Circles, unformattedProposal: UnformattedProposal, type: PROPOSALS.ASSIGN_CIRCLE): GovDefinitionAssignCircle
function proposalValidationAndFormat(circles: Circles, unformattedProposal: UnformattedProposal, type: PROPOSALS.FUNDS_ALLOCATION): GovDefinitionFundsAllocation
function proposalValidationAndFormat(circles: Circles, unformattedProposal: UnformattedProposal, type: PROPOSALS.SURVEY): GovDefinitionSurvey
function proposalValidationAndFormat(circles: Circles, unformattedProposal: UnformattedProposal, type: PROPOSALS.MEMBER_ADMITTANCE): GovDefinitionMemberAdmittance
function proposalValidationAndFormat(circles: Circles, unformattedProposal: UnformattedProposal, type: PROPOSALS.CREATE_CIRCLE): GovDefinitionCreateCircle
function proposalValidationAndFormat(circles: Circles, unformattedProposal: UnformattedProposal, type: PROPOSALS.DELETE_COMMON): GovDefinitionDeleteCommon
function proposalValidationAndFormat(circles: Circles, unformattedProposal: UnformattedProposal, type: PROPOSALS) {
    const usedCircles: Partial<Record<CircleIndex, unknown>> = {}
    const binaryWeights: { circles: number, value: number }[] = []
    let weightSum = 0

    unformattedProposal.global.weights.forEach((weight) => {
        weight.circles.forEach(number => {
            const circleIndex = circleIndexGuard(number)

            if (!circles[circleIndex]) throw new ArgumentError("circle doesnt exist in governance definition", circleIndex)
            if (usedCircles[circleIndex]) throw new ArgumentError("cant reuse circle in weight", unformattedProposal)
            else usedCircles[circleIndex] = circleIndex
        })
        weightSum = weightSum + weight.value;
        const circleIndexesGuarded = weight.circles.map(number => circleIndexGuard(number))
        binaryWeights.push({ circles: generateCirclesBinaryNumber(circleIndexesGuarded), value: weight.value })
    })

    if (weightSum !== 100) throw new ArgumentError("proposal with sum of weights is not 100", unformattedProposal)
    if (!binaryWeights.length) throw new ArgumentError("created a proposal definition without weights", unformattedProposal)

    const sortedWeights = binaryWeights.sort((a, b) => -a.value + b.value)

    const formattedProposal = {
        ...unformattedProposal,
        global: {
            ...unformattedProposal.global,
            weights: sortedWeights
        }
    }

    if (type) return formattedProposal
}

export { proposalValidationAndFormat }