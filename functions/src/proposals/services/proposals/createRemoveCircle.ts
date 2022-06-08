import { firestore } from 'firebase-admin';
import dayjs from 'dayjs';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../../util/db/eventDbService';
import { proposalsDb } from '../../db';
import { PROPOSALS } from '../../../shared/enums/governance/PROPOSALS';
import { governanceDb } from '../../../governance/db';
import { circleIndex } from '../../../shared/interfaces/governance/Circles';
import { RemoveCircleArgs } from '../../../shared/schemas/governance/removeCircle';
import { RemoveCircle } from '../../../shared/interfaces/governance/proposals/RemoveCircle';


export const createRemoveCircle = async (payload: RemoveCircleArgs) => {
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

    const RemoveCircle = await proposalsDb.add({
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
        type: PROPOSALS.REMOVE_CIRCLE,
        global,
        local,
        limitations
    }) as RemoveCircle;

    await createEvent({
        userId: proposerId,
        objectId: RemoveCircle.id,
        type: EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_CREATED,
    });

    return RemoveCircle;
};
