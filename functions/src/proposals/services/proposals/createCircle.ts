import { firestore } from 'firebase-admin';
import dayjs from 'dayjs';
import { proposalsDb } from '../../db/proposals';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { CreateCircleArgs } from '../../../shared/schemas/governance/createCircle';
import { createEvent } from '../../../util/db/eventDbService';
import { PROPOSALS } from '../../../shared/enums/governance/PROPOSALS';
import { governanceDb } from '../../../governance/db';
import { CreateCircle } from '../../../shared/interfaces/governance/proposals/CreateCircle';
import { CommonError } from '../../../util/errors';
import { validateCreateCircle } from '../../business/proposals/validateCreateCircle';


export const createCircleAction = async (payload: CreateCircleArgs) => {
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

    validateCreateCircle(governance, payload)

    if (governance?.proposals?.CREATE_CIRCLE) {
        const { proposals: { CREATE_CIRCLE: { global, local, limitations } } } = governance;
        const createCircleAction = await proposalsDb.add({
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
            objectId: createCircleAction.id,
            type: EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_CREATED,
        });

        return createCircleAction;
    } else {
        throw new CommonError("Governance definition not found", { payload })
    }


};
