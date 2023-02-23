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
import { Weight } from '../../shared/interfaces/governance/proposals/BaseProposal';
import {
    AssignCircleProposalDefinition,
    FundsAllocationProposal,
    MemberAdmittanceProposal,
    RemoveCircleProposalDefinition,
    SurveyProposal,
    CreateCircleProposal,
    DeleteCommonProposal
} from '../../shared/schemas/governance/governanceTemplate/proposals';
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

export type C = Record<number, string>

function proposalValidationAndFormat(circlesIds: C, unformattedProposal: UnformattedProposal, type: PROPOSALS.REMOVE_CIRCLE): GovDefinitionRemoveCircle
function proposalValidationAndFormat(circlesIds: C, unformattedProposal: UnformattedProposal, type: PROPOSALS.ASSIGN_CIRCLE): GovDefinitionAssignCircle
function proposalValidationAndFormat(circlesIds: C, unformattedProposal: UnformattedProposal, type: PROPOSALS.FUNDS_ALLOCATION): GovDefinitionFundsAllocation
function proposalValidationAndFormat(circlesIds: C, unformattedProposal: UnformattedProposal, type: PROPOSALS.SURVEY): GovDefinitionSurvey
function proposalValidationAndFormat(circlesIds: C, unformattedProposal: UnformattedProposal, type: PROPOSALS.MEMBER_ADMITTANCE): GovDefinitionMemberAdmittance
function proposalValidationAndFormat(circlesIds: C, unformattedProposal: UnformattedProposal, type: PROPOSALS.CREATE_CIRCLE): GovDefinitionCreateCircle
function proposalValidationAndFormat(circlesIds: C, unformattedProposal: UnformattedProposal, type: PROPOSALS.DELETE_COMMON): GovDefinitionDeleteCommon
function proposalValidationAndFormat(circlesIds: C, unformattedProposal: UnformattedProposal, type: PROPOSALS): unknown {
    const usedCircles: Partial<Record<CircleIndex, string>> = {}
    const binaryWeights: Weight[] = []
    let weightSum = 0

    unformattedProposal.global.weights.forEach((weight) => {
        weight.circles.forEach(number => {
            const circleIndex = circleIndexGuard(number)

            if (!circlesIds[circleIndex]) throw new ArgumentError("circle doesnt exist in governance definition", circleIndex)
            if (usedCircles[circleIndex]) throw new ArgumentError("cant reuse circle in weight", unformattedProposal)
            else usedCircles[circleIndex] = circlesIds[circleIndex]
        })
        weightSum = weightSum + weight.value;
        const circleIndexesGuarded = weight.circles.map(number => circleIndexGuard(number))
        binaryWeights.push({
            circles:
            {
                bin: generateCirclesBinaryNumber(circleIndexesGuarded),
                map: usedCircles
            },
            value: weight.value
        })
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

    if (type === PROPOSALS.MEMBER_ADMITTANCE) {
        const convertedProposal = unformattedProposal as MemberAdmittanceProposal
        if (!circlesIds[convertedProposal.local?.defaultCircle]) throw new ArgumentError("circle doesnt exist in governance definition", convertedProposal.local?.defaultCircle)
        const convertedFormattedProposal = formattedProposal as GovDefinitionMemberAdmittance
        convertedFormattedProposal.local.defaultCircle = circlesIds[convertedProposal.local?.defaultCircle]
        return convertedFormattedProposal
    }


    if (type) return formattedProposal
}

export { proposalValidationAndFormat }