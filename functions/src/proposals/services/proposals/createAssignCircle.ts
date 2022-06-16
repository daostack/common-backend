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
import { ArgumentError } from '../../../util/errors';
import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers';


export const createAssignCircle = async (payload: AssignCircleArgs) => {
    const {
        commonId,
        proposerId,
        title,
        description,
        images,
        files,
        links,
        circleId
    } = payload;


    const governance = await governanceDb.get({ commonId })

    const { circles } = governance

    let circleIndex: number;

    circles.find((circle, index) => {
        if (circle.id === circleId) {
            circleIndex = index
            return true
        }
    })

    if (!circleIndex) throw new ArgumentError("circleId", circleId)

    const commonMember = await CommonMembersSubcollectionDb.get({ userId: proposerId, commonId }, true)

    if (!commonMember.allowedProposals.ASSIGN_CIRCLE[circleIndex]) throw new ArgumentError("User cant propose assign of circle", { circleId, proposerId })

    const { proposals: { ASSIGN_CIRCLE: { [circleIndex as circleIndex]: { global, local, limitations } } } } = governance

    const AssignCircle = await proposalsDb.add({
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
                circleId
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
