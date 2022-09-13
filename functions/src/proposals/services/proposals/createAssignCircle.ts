import { firestore } from 'firebase-admin';
import dayjs from 'dayjs';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../../util/db/eventDbService';
import { proposalsDb } from '../../db/proposals';
import { PROPOSALS } from '../../../shared/enums/governance/PROPOSALS';
import { governanceDb } from '../../../governance/db';
import { AssignCircleArgs } from '../../../shared/schemas/governance/assignCircle';
import { AssignCircle } from '../../../shared/interfaces/governance/proposals/AssignCircle';
import { ArgumentError, CommonError } from '../../../util/errors';
import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers';
import { numberToBinary } from '../../../util/helpers/circlesBinary';
import { findGovCircleWithIndex } from '../../../util/helpers/findGovCircleWithIndex';


export const createAssignCircle = async (payload: AssignCircleArgs) => {
    const {
        commonId,
        proposerId,
        userId,
        title,
        description,
        images,
        files,
        links,
        circleId
    } = payload;


    const governance = await governanceDb.get({ commonId }, true)

    const { circleIndex } = findGovCircleWithIndex(governance.circles, circleId, true)

    if (isNaN(circleIndex)) throw new ArgumentError("circleId", circleId)

    const commonMember = await CommonMembersSubcollectionDb.get({ userId: proposerId, commonId }, true)

    const proposedCommonMember = await CommonMembersSubcollectionDb.get({ userId, commonId }, true)

    const binaryCirclesArray = Array.from(numberToBinary(proposedCommonMember.circles), Number);

    if (binaryCirclesArray[circleIndex]) throw new CommonError('circle already assigned to user', payload)

    if (commonMember?.allowedProposals?.ASSIGN_CIRCLE && !commonMember.allowedProposals.ASSIGN_CIRCLE[circleIndex])
        throw new ArgumentError("User cant propose assign of circle", { circleId, proposerId })

    if (governance?.proposals?.ASSIGN_CIRCLE) {
        const proposalGovDefinition = governance?.proposals?.ASSIGN_CIRCLE[circleIndex]

        if (typeof proposalGovDefinition === "undefined")
            throw new CommonError("Governance definition not found", { payload })

        const { global, local, limitations } = proposalGovDefinition

        const AssignCircle = await proposalsDb.add({
            data: {
                votingExpiresOn: global.discussionDuration ? null : firestore.Timestamp.fromDate(dayjs().add(global.votingDuration, 'h').toDate()),
                discussionExpiresOn: global.discussionDuration ? firestore.Timestamp.fromDate(dayjs().add(global.discussionDuration, 'h').toDate()) : null,
                args: {
                    commonId,
                    proposerId,
                    userId,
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
    } else {
        throw new CommonError("Governance definition not found", { payload })
    }
};
