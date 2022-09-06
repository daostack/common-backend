import { v4 } from "uuid"
import { governanceDb } from "../../../governance/db"
import { db } from "../../../settings"
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES"
import { PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums/governance/PROPOSALS"
import { CreateCircle } from "../../../shared/interfaces/governance/proposals/CreateCircle"
import { CircleIndex, AllowedProposals } from '../../../shared/interfaces/governance/Circles'
import { createEvent } from "../../../util/db/eventDbService"
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex"
import { proposalsDb } from "../../db"
import { validateCreateCircle } from "./validateCreateCircle"
import { Proposals } from "../../../shared/interfaces/governance/proposals"
import { RecursivePartial } from "../../../shared/utils/RecursivePartial"
import { CommonError } from "../../../util/errors"
import { setCircleByBinaryIndex, SET_CIRCLES_BINARY_ACTION } from "../../../util/helpers/setCircleByBinaryIndex"
import { circleIndexGuard } from "../../../util/circleIndexGuard"


export const createCircle = async (proposalId: string) => {
    logger.notice("trying to create a new circle", { proposalId })

    try {

        await db.runTransaction(async transaction => {
            const proposal = await proposalsDb.transactional.get(transaction, proposalId, true) as CreateCircle

            const { data: { args } } = proposal

            const { circleDefinition, commonId, includeInProposals } = args

            const governance = await governanceDb.transactional.get({ commonId, transaction }, true)

            validateCreateCircle(governance, proposal.data.args)

            const generatedAssignRemoveProposals: AllowedProposals = {}

            Object.entries(circleDefinition.allowedProposals).forEach(([key, value]) => {
                const proposalKey = key as PROPOSALS

                if (proposalKey === PROPOSALS.ASSIGN_CIRCLE || proposalKey === PROPOSALS.REMOVE_CIRCLE) {
                    const circleIds = value as string[];

                    const assignCirclePermissions: Partial<Record<CircleIndex, true>> = {}

                    circleIds.forEach(id => {
                        const { circleIndex } = findGovCircleWithIndex(governance.circles, id, true)
                        assignCirclePermissions[circleIndex] = true
                    })

                    generatedAssignRemoveProposals[proposalKey] = assignCirclePermissions

                }
                else {
                    generatedAssignRemoveProposals[proposalKey] = true
                }
            })

            const { circles } = governance;

            const newCircle = {
                name: circleDefinition.name,
                allowedActions: circleDefinition.allowedActions,
                allowedProposals: generatedAssignRemoveProposals,
                reputation: circleDefinition.reputation,
                id: v4()
            }

            const newCircleIndex = circleIndexGuard(circles.push(newCircle) - 1)

            // if proposal to change has one weight, add the index to the binary

            const newProposalWeights: RecursivePartial<Proposals> = {}

            includeInProposals.forEach(proposalKey => {
                if (proposalKey === PROPOSALS.ASSIGN_CIRCLE || proposalKey === PROPOSALS.REMOVE_CIRCLE) return
                const currentProposalDefinition = governance.proposals[proposalKey]

                if (typeof currentProposalDefinition === 'undefined') throw new CommonError("Proposal wasnt found on gov!", proposalKey);
                const { global: { weights } } = currentProposalDefinition

                if (weights.length > 1) throw new CommonError("Cannot change circle weight calculation for non 100% weight definition", { proposalKey, proposalId })

                const { newCircleBinary } = setCircleByBinaryIndex({
                    govCircles: circles,
                    index: newCircleIndex,
                    commonMemberCircles:
                        weights[0].circles,
                    action: SET_CIRCLES_BINARY_ACTION.ASSIGN
                })

                newProposalWeights[proposalKey] = { global: { weights: [{ [newCircleBinary]: 100 }] } }
            })

            // define proposals for assign/remove new circle on gov if needed
            // set permissions for assign/remove new circle on members, and their circle definition


            await governanceDb.transactional.update(transaction, governance.id, {
                circles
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