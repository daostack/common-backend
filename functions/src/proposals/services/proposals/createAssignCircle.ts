import { firestore } from 'firebase-admin';
import dayjs from 'dayjs';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../../util/db/eventDbService';
import { proposalsDb } from '../../db';
import { PROPOSALS } from '../../../shared/enums/governance/PROPOSALS';
import { governanceDb } from '../../../governance/db';
import { AssignCircleArgs } from '../../../shared/schemas/governance/assignCircle';
import { AssignCircle } from '../../../shared/interfaces/governance/proposals/AssignCircle';
import { circleIndex } from '../../../shared/interfaces/governance/Circles';


export const createAssignCircle = async (payload: AssignCircleArgs) => {
    const {
        commonId,
        proposerId,
        title,
        description,
        images,
        files,
        links
    } = payload;

    const circle = payload.circle as circleIndex

    const { proposals: { ASSIGN_CIRCLE: { [circle]: { global, limitations, local } } } } = await governanceDb.get({ commonId })

    const AssignCircle = await proposalsDb.add({
        data: {
            expiresOn: firestore.Timestamp.fromDate(dayjs().add(global.duration, 'h').toDate()),
            args: {
                commonId,
                proposerId,
                title,
                description,
                images,
                files,
                links,
                circle
            },
        },
        type: PROPOSALS.ASSIGN_CIRCLE,
        global,
        local,
        limitations
    }) as AssignCircle;

    await createEvent({
        userId: proposerId,
        objectId: AssignCircle.id,
        type: EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_CREATED,
    });

    return AssignCircle;
};
