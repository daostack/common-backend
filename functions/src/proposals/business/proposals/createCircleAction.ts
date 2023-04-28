import { v4 } from "uuid"
import { governanceDb } from "../../../governance/db"
import { db } from "../../../settings"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { CreateCircle } from "../../../shared/interfaces/governance/proposals/CreateCircle"
import { AllowedProposals, CIRCLE_TYPES, CirclesMap } from '../../../shared/interfaces/governance/Circles'
import { createEventTransactional } from "../../../util/db/eventDbService"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { proposalsDb } from "../../db/proposals"
import { validateCreateCircle } from "./validateCreateCircle"
import { GovDefinitionAssignCircle, GovDefinitionRemoveCircle, Proposals } from "../../../shared/interfaces/governance/proposals"
import { RecursivePartial } from "../../../shared/utils/RecursivePartial"
import { CommonError } from "../../../util/errors"
import { setCircleByBinaryIndex, SET_CIRCLES_BINARY_ACTION } from "../../../util/helpers/setCircleByBinaryIndex"
import { circleIndexGuard } from "../../../util/circleIndexGuard"
import { AssignCircle } from "../../../shared/interfaces/governance/proposals/AssignCircle"
import { CreateCircleActionArgs } from "../../../shared/schemas/governance/createCircle"
import { C, proposalValidationAndFormat } from "../../../governance/business/proposalValidationAndFormat"
import { assignCircleProposalDefinition, removeCircleProposalDefinition } from "../../../shared/schemas/governance/governanceTemplate/proposals"
import { isDefined } from "../../../util/isDefined"
import { DbOperationType, TransactionOperationConfig } from "../../../util/db/operations"


export const createCircleAction = async (args: CreateCircleActionArgs, config: TransactionOperationConfig) => {
    const { circleDefinition, existingCircleChanges, commonId, includeInProposals, type } = args

    const governance = await governanceDb.transactional.get({ commonId, transaction: config.transaction }, true)

    const allCircleNames = Object.values(governance.circles).map(circle => circle.name.toLowerCase())

    if (allCircleNames.find(existingCircleName => existingCircleName === args.circleDefinition.name.toLowerCase())) throw { msg: "Name must be unique", args }

    validateCreateCircle(governance, args)

    const modifiedCircles = Object.assign({}, governance.circles);

    const generatedAssignRemoveProposals: AllowedProposals = {}

    const newCircle = {
        ...(type === CIRCLE_TYPES.project && { type: CIRCLE_TYPES.project }),
        name: circleDefinition.name,
        allowedActions: circleDefinition.allowedActions,
        allowedProposals: generatedAssignRemoveProposals,
        hierarchy: null,
        id: v4(),
    }

    const newCircleIndex = circleIndexGuard(Math.max(...Object.keys(governance.circles).map(Number)) + 1)

    modifiedCircles[newCircleIndex] = newCircle

    Object.entries(circleDefinition.allowedProposals).forEach(([key, value]) => {
        const proposalKey = key as PROPOSALS

        if (proposalKey === PROPOSALS.ASSIGN_CIRCLE || proposalKey === PROPOSALS.REMOVE_CIRCLE) {
            const circleIds = value as string[];

            const circlePermissions: Partial<Record<string, true>> = {}

            circleIds.forEach(id => {
                circlePermissions[id] = true
            })

            if (proposalKey === PROPOSALS.ASSIGN_CIRCLE
                && circleDefinition.allowedProposals?.selfAssign)
                circlePermissions[newCircle.id] = true
            if (proposalKey === PROPOSALS.REMOVE_CIRCLE &&
                circleDefinition.allowedProposals?.selfRemove)
                circlePermissions[newCircle.id] = true

            generatedAssignRemoveProposals[proposalKey] = circlePermissions

        }
        else {
            generatedAssignRemoveProposals[proposalKey] = true
        }
    })



    // if proposal to change has one weight, add the index to the binary

    const newProposalWeights: RecursivePartial<Proposals> = {}

    includeInProposals.forEach((proposalKey: PROPOSALS) => {
        if (proposalKey === PROPOSALS.ASSIGN_CIRCLE || proposalKey === PROPOSALS.REMOVE_CIRCLE) return
        const currentProposalDefinition = governance.proposals[proposalKey]

        if (typeof currentProposalDefinition === 'undefined') throw new CommonError("Proposal wasnt found on gov!", proposalKey);
        const { global: { weights } } = currentProposalDefinition

        if (weights.length > 1) throw new CommonError("Cannot change circle weight calculation for non 100% weight definition", { proposalKey, args })

        const { newCircles } = setCircleByBinaryIndex({
            govCircles: modifiedCircles,
            index: newCircleIndex,
            commonMemberCircles:
                weights[0].circles.bin,
            action: SET_CIRCLES_BINARY_ACTION.ASSIGN
        })

        newProposalWeights[proposalKey] = { global: { weights: [{ [newCircles.bin]: 100 }] } }
    })

    // define proposals for assign/remove new circle on gov if needed
    // set permissions for assign/remove new circle on members, and their circle definition
    existingCircleChanges.forEach(existingCircle => {
        const { circle } = findGovCircleWithIndex(modifiedCircles, existingCircle.id)

        if (existingCircle?.allowedAssignProposal) {
            const circleAllowedProposals = circle.allowedProposals?.ASSIGN_CIRCLE;

            if (typeof circleAllowedProposals === 'undefined') {
                circle.allowedProposals.ASSIGN_CIRCLE = { [newCircle.id]: true }
            }
            else {
                circleAllowedProposals[newCircle.id] = true
            }
        }

        if (existingCircle?.allowedRemoveProposal) {
            const circleAllowedProposals = circle.allowedProposals?.REMOVE_CIRCLE;

            if (typeof circleAllowedProposals === 'undefined') {
                circle.allowedProposals.REMOVE_CIRCLE = { [newCircle.id]: true }
            }
            else {
                circleAllowedProposals[newCircle.id] = true
            }
        }

        if (existingCircle?.assignProposalWeights) {
            const currentProposalDefinition = governance.proposals.ASSIGN_CIRCLE

            if (typeof currentProposalDefinition === 'undefined') throw new CommonError("Proposal wasnt found on gov!", { type: PROPOSALS.ASSIGN_CIRCLE, existingCircle });
            if (typeof currentProposalDefinition[circle.id] === 'undefined') throw new CommonError("Proposal wasnt found on gov!", { type: PROPOSALS.ASSIGN_CIRCLE, existingCircle });
            const { global: { weights } } = currentProposalDefinition[circle.id] as AssignCircle

            if (weights.length > 1) throw new CommonError("Cannot change circle weight calculation for non 100% weight definition", { proposalKey: PROPOSALS.ASSIGN_CIRCLE, args })

            const { newCircles } = setCircleByBinaryIndex({
                govCircles: modifiedCircles,
                index: newCircleIndex,
                commonMemberCircles:
                    weights[0].circles.bin,
                action: SET_CIRCLES_BINARY_ACTION.ASSIGN
            })

            if (typeof newProposalWeights.ASSIGN_CIRCLE === 'undefined') {
                newProposalWeights.ASSIGN_CIRCLE = { [circle.id]: { global: { weights: [{ [newCircles.bin]: 100 }] } } }
            }
            else {
                newProposalWeights.ASSIGN_CIRCLE[circle.id] = { global: { weights: [{ [newCircles.bin]: 100 }] } }
            }

        }

        if (existingCircle?.removeProposalWeights) {
            const currentProposalDefinition = governance.proposals.REMOVE_CIRCLE

            if (typeof currentProposalDefinition === 'undefined') throw new CommonError("Proposal wasnt found on gov!", { type: PROPOSALS.REMOVE_CIRCLE, existingCircle });
            if (typeof currentProposalDefinition[circle.id] === 'undefined') throw new CommonError("Proposal wasnt found on gov!", { type: PROPOSALS.REMOVE_CIRCLE, existingCircle });
            const { global: { weights } } = currentProposalDefinition[circle.id] as AssignCircle

            if (weights.length > 1) throw new CommonError("Cannot change circle weight calculation for non 100% weight definition", { proposalKey: PROPOSALS.REMOVE_CIRCLE, args })

            const { newCircles } = setCircleByBinaryIndex({
                govCircles: modifiedCircles,
                index: newCircleIndex,
                commonMemberCircles:
                    weights[0].circles.bin,
                action: SET_CIRCLES_BINARY_ACTION.ASSIGN
            })

            if (typeof newProposalWeights.REMOVE_CIRCLE === 'undefined') {
                newProposalWeights.REMOVE_CIRCLE = { [circle.id]: { global: { weights: [{ circles: newCircles, value: 100 }] } } }
            }
            else {
                newProposalWeights.REMOVE_CIRCLE[circle.id] = { global: { weights: [{ circles: newCircles, value: 100 }] } }
            }

        }
    })

    const circlesMap: CirclesMap['map'] = Object.entries(modifiedCircles).reduce((prev, [index, circle]) => ({ ...prev, [index]: circle.id }), {})
    const reverseCirclesMap: Record<string, number> = Object.entries(modifiedCircles).reduce((prev, [index, circle]) => ({ ...prev, [circle.id]: index }), {})


    const { assignProposalDefinition, removeProposalDefinition } = circleDefinition

    let assignCircleNewCircleProposal: GovDefinitionAssignCircle | undefined
    let removeCircleNewCircleProposal: GovDefinitionRemoveCircle | undefined

    if (assignProposalDefinition) {
        const unformattedAssignProposalDefinition = await assignCircleProposalDefinition.validate({
            global: {
                ...assignProposalDefinition?.global, weights: assignProposalDefinition?.global.weights.map(({ value, circles }) => {
                    return {
                        circles: circles.map(circleId => {
                            if (reverseCirclesMap[circleId]) return reverseCirclesMap[circleId]
                        }), value
                    }
                }).filter(isDefined)
            }, local: {}, limitations: {}
        })
        assignCircleNewCircleProposal = proposalValidationAndFormat(circlesMap as C, unformattedAssignProposalDefinition, PROPOSALS.ASSIGN_CIRCLE)
    }

    if (removeProposalDefinition) {
        const unformattedRmoveProposalDefinition = await removeCircleProposalDefinition.validate({
            global: {
                ...removeProposalDefinition?.global, weights: removeProposalDefinition?.global?.weights.map(({ value, circles }) => {
                    return {
                        circles: circles.map(circleId => {
                            if (reverseCirclesMap[circleId]) return reverseCirclesMap[circleId]
                        }), value
                    }
                }).filter(isDefined)
            }, local: {}, limitations: {}
        })
        removeCircleNewCircleProposal = proposalValidationAndFormat(circlesMap as C, unformattedRmoveProposalDefinition, PROPOSALS.REMOVE_CIRCLE)
    }

    const newProposals = {
        ...(assignCircleNewCircleProposal && {
            [PROPOSALS.ASSIGN_CIRCLE]: {
                [newCircle.id]: assignCircleNewCircleProposal
            }
        }),
        ...(removeCircleNewCircleProposal && {
            [PROPOSALS.REMOVE_CIRCLE]: {
                [newCircle.id]: removeCircleNewCircleProposal
            }
        })
    } as RecursivePartial<Proposals>

    await governanceDb.transactional.update(config.transaction, governance.id, {
        circles: modifiedCircles,
        proposals: newProposals
    })

    return newCircle
}

export const executeCreateCircleProposal = async (proposalId: string) => {
    logger.notice("trying to create a new circle", { proposalId })

    try {

        await db.runTransaction(async transaction => {
            const proposal = await proposalsDb.transactional.get(transaction, proposalId, true) as CreateCircle

            const { data: { args } } = proposal

            await createCircleAction(args, { type: DbOperationType.Transaction, transaction })

            await proposalsDb.transactional.update(transaction, proposal.id, { state: PROPOSAL_STATE.COMPLETED })

            await createEventTransactional({
                type: EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_COMPLETED,
                objectId: args.commonId,
                userId: proposal.data.args.proposerId
            }, transaction);
        })


    } catch (e) {
        logger.notice("Failed to create a new circle", { proposalId, error: e })
        await proposalsDb.update(proposalId, { state: PROPOSAL_STATE.FAILED })

        return;
    }
}