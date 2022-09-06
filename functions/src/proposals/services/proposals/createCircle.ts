import { firestore } from 'firebase-admin';
import dayjs from 'dayjs';
import { proposalsDb } from '../../db';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { CreateCircleArgs } from '../../../shared/schemas/governance/createCircle';
import { createEvent } from '../../../util/db/eventDbService';
import { PROPOSALS } from '../../../shared/enums/governance/PROPOSALS';
import { governanceDb } from '../../../governance/db';
import { CreateCircle } from '../../../shared/interfaces/governance/proposals/CreateCircle';
import { CommonError } from '../../../util/errors';
import { findGovCircleWithIndex } from '../../../util/helpers/findGovCircleWithIndex';


export const createCircle = async (payload: CreateCircleArgs) => {
    const {
        commonId,
        proposerId,
        title,
        description,
        images,
        files,
        links,
        circleDefinition,
        existingCircleChanges,
        includeInProposals
    } = payload;

    const governance = await governanceDb.get({ commonId }, true)

    if (governance.circles.length >= 32) throw new CommonError("Circles limit reached", payload)

    const governanceCircleIds = new Set(...governance.circles.map(circle => circle.id))

    // unique name
    Object.entries(governance.circles).forEach(([_key, circle]) => {
        if (circle.name.toLowerCase() === circleDefinition.name.toLowerCase())
            throw new CommonError("Name must be unique in governance circles", { name: circleDefinition.name })
    })

    // weight ids in assign/remove exists on gov
    if (circleDefinition?.assignProposalDefinition) {
        circleDefinition.assignProposalDefinition.global.weights
            .reduce<string[]>((prev, current) => {
                return [...new Set([...prev, ...current.circles])]
            }, []).forEach(circleId => {
                if (!governanceCircleIds.has(circleId)) throw new CommonError("circle is not defined on governance", { circleId, payload })
            })
    }

    if (circleDefinition?.removeProposalDefinition) {
        circleDefinition.removeProposalDefinition.global.weights
            .reduce<string[]>((prev, current) => {
                return [...new Set([...prev, ...current.circles])]
            }, []).forEach(circleId => {
                if (!governanceCircleIds.has(circleId)) throw new CommonError("circle is not defined on governance", { circleId, payload })
            })
    }

    // circles in existingCircleChanges are defined by id on governance (including assign/remove proposals)
    // existingCircleChanges - allowedAssignProposal and allowedRemoveProposal should be true only if circleDefinition has assign/remove defined
    existingCircleChanges.forEach(exCircle => {
        if (!governanceCircleIds.has(exCircle.id)) throw new CommonError("circle is not defined on governance", { circleId: exCircle.id, payload })

        const { circleIndex, circle } = findGovCircleWithIndex(governance.circles, exCircle.id, true)

        const assignProposals = governance.proposals?.ASSIGN_CIRCLE
        const removeProposals = governance.proposals?.REMOVE_CIRCLE

        if (exCircle.assignProposalWeights &&
            typeof assignProposals !== 'undefined' &&
            !assignProposals[circleIndex]) {
            throw new CommonError("Cannot add weight to assign circle proposal for non existant proposal",
                { circleId: circle.id, payload })
        }
        if (exCircle.removeProposalWeights &&
            typeof removeProposals !== 'undefined' &&
            !removeProposals[circleIndex]) {
            throw new CommonError("Cannot add weight to remove circle proposal for non existant proposal",
                { circleId: circle.id, payload })
        }

        if (exCircle.allowedAssignProposal && !circleDefinition.assignProposalDefinition) {
            throw new CommonError("Cannot add option to assign circle without having an assign circle proposal defined", { payload })
        }

        if (exCircle.allowedRemoveProposal && !circleDefinition.removeProposalDefinition) {
            throw new CommonError("Cannot add option to assign circle without having an assign circle proposal defined", { payload })
        }
    })

    // includedInProposals types are defined in governance definition
    includeInProposals.forEach(proposalKey => {
        if (!governance?.proposals[proposalKey]) throw new CommonError("proposal not defined in governance", { proposalKey, payload })
    })

    // circleDefinition.allowedProposals must be contained in governance and if assign/remove circle - must be contained in the circle by id
    Object.entries(circleDefinition.allowedProposals).forEach(([proposalKey, value]) => {
        const castedProposalKey = proposalKey as PROPOSALS

        if (!governance.proposals[castedProposalKey])
            throw new CommonError("Cannot allow proposal if doesnt exist on governance",
                { proposalKey, payload })

        if (proposalKey === PROPOSALS.ASSIGN_CIRCLE || proposalKey === PROPOSALS.REMOVE_CIRCLE) {
            if (Array.isArray(value)) {
                value.forEach(circleId => {
                    const { circleIndex } = findGovCircleWithIndex(governance.circles, circleId, true)
                    const proposal = governance.proposals[proposalKey];
                    if (!proposal || !proposal[circleIndex]) throw new CommonError("proposal not defined on governance", { proposalKey, payload })
                })
            }
        }
    })


    if (governance?.proposals?.CREATE_CIRCLE) {
        const { proposals: { CREATE_CIRCLE: { global, local, limitations } } } = governance;
        const createCircle = await proposalsDb.add({
            data: {
                votingExpiresOn: global.discussionDuration ? null : firestore.Timestamp.fromDate(dayjs().add(global.votingDuration, 'h').toDate()),
                discussionExpiresOn: global.discussionDuration ? firestore.Timestamp.fromDate(dayjs().add(global.discussionDuration, 'h').toDate()) : null,
                args: {
                    commonId,
                    proposerId,
                    title,
                    description,
                    images,
                    files,
                    links,
                    circleDefinition,
                    existingCircleChanges,
                    includeInProposals
                },
            },
            local,
            limitations,
            global,
            type: PROPOSALS.CREATE_CIRCLE
        }) as CreateCircle;

        await createEvent({
            userId: proposerId,
            objectId: createCircle.id,
            type: EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_CREATED,
        });

        return createCircle;
    } else {
        throw new CommonError("Governance definition not found", { payload })
    }


};
