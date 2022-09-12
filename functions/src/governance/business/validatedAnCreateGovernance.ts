import { v4 } from 'uuid';
import { ArgumentError, CommonError } from '../../util/errors';
import { GovernanceTemplate, governanceTemplate } from '../../shared/schemas/governance/governanceTemplate/governanceTemplate'
import { PROPOSALS } from '../../shared/enums/governance/PROPOSALS';
import { Circle, AllowedProposals } from '../../shared/interfaces/governance/Circles';
import { Proposals } from '../../shared/interfaces/governance/proposals/index';
import { proposalValidationAndFormat } from '../business/proposalValidationAndFormat';
import { circleIndexGuard } from '../../util/circleIndexGuard';
import { Governance } from '../../shared/interfaces/governance/Governance';
import { BaseEntity } from '../../shared/interfaces';
import { UnstructuredRules, unstructuredRules as unstructuredRulesSchema } from '../../shared/schemas/governance/governanceTemplate/unstructuredRules';

/**
 * The assumption is the common id is final
 */

export const validatedAnCreateGovernance = async (commonId: string, payload: GovernanceTemplate, rules: UnstructuredRules) => {

    const validatedGovernanceDraft = await governanceTemplate.validate(payload, { abortEarly: false, stripUnknown: false })
    const unstructuredRules = await unstructuredRulesSchema.validate(rules, { abortEarly: false, stripUnknown: false })


    const { proposals, actions, circles } = validatedGovernanceDraft;

    const governanceActions = Object.keys(actions)
    const governanceProposals = Object.keys(proposals)

    const formattedProposals: Partial<Proposals> = {};

    const formattedCircles = circles.reduce<Circle[]>((prev, next, index) => {

        const allowedActions = Object.keys(next.allowedActions);

        const actionsContained = allowedActions.every(action => governanceActions.includes(action));
        if (!actionsContained) throw new ArgumentError("actions in circle are not contained in the governance definition", next)


        const allowedProposals: AllowedProposals = {};

        Object.entries(next.allowedProposals).forEach(([proposalKey]) => {

            if (proposalKey === PROPOSALS.ASSIGN_CIRCLE ||
                proposalKey === PROPOSALS.REMOVE_CIRCLE) return

            if (!governanceProposals.includes(proposalKey))
                throw new ArgumentError("proposals in circle are not contained in the governance definition", next)

            if (proposalKey !== PROPOSALS.ASSIGN_CIRCLE &&
                proposalKey !== PROPOSALS.REMOVE_CIRCLE) {
                allowedProposals[proposalKey as PROPOSALS] = true
            }
        })

        if (next.allowedProposals?.ASSIGN_CIRCLE &&
            !next.allowedProposals.ASSIGN_CIRCLE.every((circleIndex) => circles[circleIndex])
        ) {
            throw new CommonError("Assign circle indexes are not defined in governance",
                { circles: next.allowedProposals?.ASSIGN_CIRCLE })
        } else if (next.allowedProposals?.ASSIGN_CIRCLE) {
            allowedProposals.ASSIGN_CIRCLE = next.allowedProposals.ASSIGN_CIRCLE.reduce((prev, next) => {
                return { ...prev, [next]: true }
            }, {})
        }

        if (next.allowedProposals?.REMOVE_CIRCLE &&
            !next.allowedProposals.REMOVE_CIRCLE.every((circleIndex) => circles[circleIndex])
        ) {
            throw new CommonError("Remove circle indexes are not defined in governance",
                { circles: next.allowedProposals?.REMOVE_CIRCLE })
        } else if (next.allowedProposals?.REMOVE_CIRCLE) {
            allowedProposals.REMOVE_CIRCLE = next.allowedProposals.REMOVE_CIRCLE.reduce((prev, next) => {
                return { ...prev, [next]: true }
            }, {})
        }

        if (next.assignProposalDefinition) {
            if (!formattedProposals.ASSIGN_CIRCLE) {
                formattedProposals[PROPOSALS.ASSIGN_CIRCLE] = {
                    [circleIndexGuard(index)]: proposalValidationAndFormat(circles, next.assignProposalDefinition, PROPOSALS.ASSIGN_CIRCLE)
                }
            } else {
                formattedProposals.ASSIGN_CIRCLE[circleIndexGuard(index)] =
                    proposalValidationAndFormat(circles, next.assignProposalDefinition, PROPOSALS.ASSIGN_CIRCLE)
            }
        }

        if (next.removeProposalDefinition) {
            if (!formattedProposals.REMOVE_CIRCLE) {
                formattedProposals[PROPOSALS.REMOVE_CIRCLE] = {
                    [circleIndexGuard(index)]: proposalValidationAndFormat(circles, next.removeProposalDefinition, PROPOSALS.REMOVE_CIRCLE)
                }
            } else {
                formattedProposals.REMOVE_CIRCLE[circleIndexGuard(index)] =
                    proposalValidationAndFormat(circles, next.removeProposalDefinition, PROPOSALS.REMOVE_CIRCLE)
            }
        }

        const circle: Circle = {
            id: v4(),
            name: next.name,
            reputation: next.reputation,
            allowedActions: next.allowedActions,
            allowedProposals
        };

        return [...prev, circle];
    }, []);

    (Object.keys(proposals) as Array<keyof typeof proposals>).forEach((proposalKey) => {

        const proposal = proposals[proposalKey]
        if (!proposal) throw new CommonError("Proposal is undefined on governance!", { payload, proposalKey })

        switch (proposalKey) {
            case PROPOSALS.MEMBER_ADMITTANCE:
                formattedProposals.MEMBER_ADMITTANCE = proposalValidationAndFormat(circles, proposal, PROPOSALS.MEMBER_ADMITTANCE)
                break
            case PROPOSALS.FUNDS_ALLOCATION:
                formattedProposals.FUNDS_ALLOCATION = proposalValidationAndFormat(circles, proposal, PROPOSALS.FUNDS_ALLOCATION)
                break
            case PROPOSALS.SURVEY:
                formattedProposals.SURVEY = proposalValidationAndFormat(circles, proposal, PROPOSALS.SURVEY)
                break
            case PROPOSALS.CREATE_CIRCLE:
                formattedProposals.CREATE_CIRCLE = proposalValidationAndFormat(circles, proposal, PROPOSALS.CREATE_CIRCLE)
                break
            case PROPOSALS.DELETE_COMMON:
                formattedProposals.DELETE_COMMON = proposalValidationAndFormat(circles, proposal, PROPOSALS.DELETE_COMMON)
                break
            default:
                throw new CommonError("Unimplemented proposalkey!", { proposalKey, payload })
        }
    })

    const formattedUnstructuredRules = unstructuredRules.reduce((prev, next) => ({ ...prev, [v4()]: next }), {})

    const structuredGovernance: Omit<Governance, keyof BaseEntity> = {
        proposals: formattedProposals,
        circles: formattedCircles,
        unstructuredRules: formattedUnstructuredRules,
        actions,
        commonId
    }

    return structuredGovernance
}

