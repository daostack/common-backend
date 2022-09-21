import { v4 } from "uuid"
import { governanceDb } from "../../../governance/db"
import { db } from "../../../settings"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { CreateCircle } from "../../../shared/interfaces/governance/proposals/CreateCircle"
import { CircleIndex, AllowedProposals } from '../../../shared/interfaces/governance/Circles'
import { createEvent } from "../../../util/db/eventDbService"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { proposalsDb } from "../../db/proposals"
import { validateCreateCircle } from "./validateCreateCircle"
import { Proposals } from "../../../shared/interfaces/governance/proposals"
import { RecursivePartial } from "../../../shared/utils/RecursivePartial"
import { CommonError } from "../../../util/errors"
import { setCircleByBinaryIndex, SET_CIRCLES_BINARY_ACTION } from "../../../util/helpers/setCircleByBinaryIndex"
import { circleIndexGuard } from "../../../util/circleIndexGuard"
import { AssignCircle } from "../../../shared/interfaces/governance/proposals/AssignCircle"
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers"
import { CommonMembersSubcollection } from "../../../commons/db/commonMembers/CommonMembersSubcollection"
import { isEmpty } from "lodash"


export const createCircle = async (proposalId: string) => {
    logger.notice("trying to create a new circle", { proposalId })

    try {

        await db.runTransaction(async transaction => {
            const proposal = await proposalsDb.transactional.get(transaction, proposalId, true) as CreateCircle

            const { data: { args } } = proposal

            const { circleDefinition, existingCircleChanges, commonId, includeInProposals } = args

            const governance = await governanceDb.transactional.get({ commonId, transaction }, true)

            validateCreateCircle(governance, proposal.data.args)

            const commonMemberCircles = await CommonMembersSubcollectionDb.transactional.getMany({ transaction, commonId }, true)

            const modifiedCircles = Object.assign({}, governance.circles);

            const generatedAssignRemoveProposals: AllowedProposals = {}

            const newCircle = {
                name: circleDefinition.name,
                allowedActions: circleDefinition.allowedActions,
                allowedProposals: generatedAssignRemoveProposals,
                reputation: circleDefinition.reputation,
                id: v4()
            }

            const newCircleIndex = circleIndexGuard(Math.max(...Object.keys(governance.circles).map(Number)) + 1)

            modifiedCircles[newCircleIndex] = newCircle

            Object.entries(circleDefinition.allowedProposals).forEach(([key, value]) => {
                const proposalKey = key as PROPOSALS

                if (proposalKey === PROPOSALS.ASSIGN_CIRCLE || proposalKey === PROPOSALS.REMOVE_CIRCLE) {
                    const circleIds = value as string[];

                    const circlePermissions: Partial<Record<CircleIndex, true>> = {}

                    circleIds.forEach(id => {
                        const { circleIndex } = findGovCircleWithIndex(governance.circles, id)
                        circlePermissions[circleIndex] = true
                    })

                    if (proposalKey === PROPOSALS.ASSIGN_CIRCLE
                        && circleDefinition.allowedProposals?.selfAssign)
                        circlePermissions[newCircleIndex] = true
                    if (proposalKey === PROPOSALS.REMOVE_CIRCLE &&
                        circleDefinition.allowedProposals?.selfRemove)
                        circlePermissions[newCircleIndex] = true

                    generatedAssignRemoveProposals[proposalKey] = circlePermissions

                }
                else {
                    generatedAssignRemoveProposals[proposalKey] = true
                }
            })



            // if proposal to change has one weight, add the index to the binary

            const newProposalWeights: RecursivePartial<Proposals> = {}

            includeInProposals.forEach(proposalKey => {
                if (proposalKey === PROPOSALS.ASSIGN_CIRCLE || proposalKey === PROPOSALS.REMOVE_CIRCLE) return
                const currentProposalDefinition = governance.proposals[proposalKey]

                if (typeof currentProposalDefinition === 'undefined') throw new CommonError("Proposal wasnt found on gov!", proposalKey);
                const { global: { weights } } = currentProposalDefinition

                if (weights.length > 1) throw new CommonError("Cannot change circle weight calculation for non 100% weight definition", { proposalKey, proposalId })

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
                const { circleIndex, circle } = findGovCircleWithIndex(modifiedCircles, existingCircle.id)

                if (existingCircle?.allowedAssignProposal) {
                    const circleAllowedProposals = circle.allowedProposals?.ASSIGN_CIRCLE;

                    if (typeof circleAllowedProposals === 'undefined') {
                        circle.allowedProposals.ASSIGN_CIRCLE = { [newCircleIndex]: true }
                    }
                    else {
                        circleAllowedProposals[newCircleIndex] = true
                    }
                }

                if (existingCircle?.allowedRemoveProposal) {
                    const circleAllowedProposals = circle.allowedProposals?.REMOVE_CIRCLE;

                    if (typeof circleAllowedProposals === 'undefined') {
                        circle.allowedProposals.REMOVE_CIRCLE = { [newCircleIndex]: true }
                    }
                    else {
                        circleAllowedProposals[newCircleIndex] = true
                    }
                }

                if (existingCircle?.assignProposalWeights) {
                    const currentProposalDefinition = governance.proposals.ASSIGN_CIRCLE

                    if (typeof currentProposalDefinition === 'undefined') throw new CommonError("Proposal wasnt found on gov!", { type: PROPOSALS.ASSIGN_CIRCLE, existingCircle });
                    if (typeof currentProposalDefinition[circleIndex] === 'undefined') throw new CommonError("Proposal wasnt found on gov!", { type: PROPOSALS.ASSIGN_CIRCLE, existingCircle });
                    const { global: { weights } } = currentProposalDefinition[circleIndex] as AssignCircle

                    if (weights.length > 1) throw new CommonError("Cannot change circle weight calculation for non 100% weight definition", { proposalKey: PROPOSALS.ASSIGN_CIRCLE, proposalId })

                    const { newCircles } = setCircleByBinaryIndex({
                        govCircles: modifiedCircles,
                        index: newCircleIndex,
                        commonMemberCircles:
                            weights[0].circles.bin,
                        action: SET_CIRCLES_BINARY_ACTION.ASSIGN
                    })

                    if (typeof newProposalWeights.ASSIGN_CIRCLE === 'undefined') {
                        newProposalWeights.ASSIGN_CIRCLE = { [circleIndex]: { global: { weights: [{ [newCircles.bin]: 100 }] } } }
                    }
                    else {
                        newProposalWeights.ASSIGN_CIRCLE[circleIndex] = { global: { weights: [{ [newCircles.bin]: 100 }] } }
                    }

                }

                if (existingCircle?.removeProposalWeights) {
                    const currentProposalDefinition = governance.proposals.REMOVE_CIRCLE

                    if (typeof currentProposalDefinition === 'undefined') throw new CommonError("Proposal wasnt found on gov!", { type: PROPOSALS.REMOVE_CIRCLE, existingCircle });
                    if (typeof currentProposalDefinition[circleIndex] === 'undefined') throw new CommonError("Proposal wasnt found on gov!", { type: PROPOSALS.REMOVE_CIRCLE, existingCircle });
                    const { global: { weights } } = currentProposalDefinition[circleIndex] as AssignCircle

                    if (weights.length > 1) throw new CommonError("Cannot change circle weight calculation for non 100% weight definition", { proposalKey: PROPOSALS.REMOVE_CIRCLE, proposalId })

                    const { newCircles } = setCircleByBinaryIndex({
                        govCircles: modifiedCircles,
                        index: newCircleIndex,
                        commonMemberCircles:
                            weights[0].circles.bin,
                        action: SET_CIRCLES_BINARY_ACTION.ASSIGN
                    })

                    if (typeof newProposalWeights.REMOVE_CIRCLE === 'undefined') {
                        newProposalWeights.REMOVE_CIRCLE = { [circleIndex]: { global: { weights: [{ circles: newCircles, value: 100 }] } } }
                    }
                    else {
                        newProposalWeights.REMOVE_CIRCLE[circleIndex] = { global: { weights: [{ circles: newCircles, value: 100 }] } }
                    }

                }
            })

            commonMemberCircles.forEach(commonMember => {
                const allowedProposals: AllowedProposals = {}

                existingCircleChanges.forEach(existing => {
                    if (Object.values(commonMember.circles.map).find(id => id === existing.id)) {
                        if (existing.allowedAssignProposal && typeof allowedProposals.ASSIGN_CIRCLE === 'undefined') {
                            allowedProposals.ASSIGN_CIRCLE = { [newCircleIndex]: true }
                        }
                        else if (existing.allowedAssignProposal && allowedProposals.ASSIGN_CIRCLE) {
                            allowedProposals.ASSIGN_CIRCLE[newCircleIndex] = true
                        }

                        if (existing.removeProposalWeights && typeof allowedProposals.REMOVE_CIRCLE === 'undefined') {
                            allowedProposals.REMOVE_CIRCLE = { [newCircleIndex]: true }
                        }
                        else if (allowedProposals.REMOVE_CIRCLE) {
                            allowedProposals.REMOVE_CIRCLE[newCircleIndex] = true
                        }
                    }
                })

                if (!isEmpty(allowedProposals)) transaction.set(CommonMembersSubcollection(commonId).doc(commonMember.id),
                    { allowedProposals }, { merge: true })
            })


            await governanceDb.transactional.update(transaction, governance.id, {
                circles: modifiedCircles
            })

            await proposalsDb.transactional.update(transaction, proposal.id, { state: PROPOSAL_STATE.COMPLETED })

            await createEvent({
                type: EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_COMPLETED,
                objectId: commonId,
                userId: proposal.data.args.proposerId
            });
        })


    } catch (e) {
        logger.notice("Failed to create a new circle", { proposalId, error: e })
        await proposalsDb.update(proposalId, { state: PROPOSAL_STATE.FAILED })

        return;
    }
}