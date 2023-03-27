import { Timestamp } from 'firebase-admin/firestore';
import dayjs from 'dayjs';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../../util/dbutils/eventDbService';
import { proposalsDb } from '../../db/proposals';
import { PROPOSALS } from '../../../shared/enums/governance/PROPOSALS';
import { governanceDb } from '../../../governance/db';
import { RemoveCircleArgs } from '../../../shared/schemas/governance/removeCircle';
import { RemoveCircle } from '../../../shared/interfaces/governance/proposals/RemoveCircle';
import { ArgumentError, CommonError } from '../../../util/errors';
import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers';
import { generateCirclesDataForCommonMember } from '../../../commons/business/generateCirclesDataForCommonMember';
import { createCommonFeedObject } from '../../../commons/business/createCommonFeedObject';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


export const createRemoveCircle = async (payload: RemoveCircleArgs, manager: TransactionManager) => {
    const {
        commonId,
        proposerId,
        userId,
        title,
        description,
        images,
        files,
        links,
        circleId,
        circleVisibility,
    } = payload;

    const governance = await governanceDb.get({ commonId }, true, manager)

    const commonMember = await CommonMembersSubcollectionDb.get({ userId: proposerId, commonId }, true, manager)

    const proposedCommonMember = await CommonMembersSubcollectionDb.get({ userId, commonId }, true, manager)

    const circlesDataProposer = generateCirclesDataForCommonMember(governance.circles, commonMember.circleIds)

    if (!proposedCommonMember.circleIds.find(id => id === circleId)) throw new CommonError('user is not in the circle', payload)

    if (circlesDataProposer?.allowedProposals?.REMOVE_CIRCLE && !circlesDataProposer.allowedProposals.REMOVE_CIRCLE[circleId])
        throw new ArgumentError("User cant propose removal of circle", { circleId, proposerId })

    if (governance?.proposals?.REMOVE_CIRCLE) {
        const proposalGovDefinition = governance?.proposals?.REMOVE_CIRCLE[circleId]

        if (typeof proposalGovDefinition === "undefined")
            throw new CommonError("Governance definition not found", { payload })

        const { global, local, limitations } = proposalGovDefinition

        const RemoveCircle = await proposalsDb.add({
            data: {
                votingExpiresOn: global.discussionDuration ? null : Timestamp.fromDate(dayjs().add(global.votingDuration, 'h').toDate()),
                discussionExpiresOn: global.discussionDuration ? Timestamp.fromDate(dayjs().add(global.discussionDuration, 'h').toDate()) : null,
                args: {
                    commonId,
                    proposerId,
                    userId,
                    title,
                    description,
                    images,
                    files,
                    links,
                    circleId,
                    circleVisibility,
                },
            },
            type: PROPOSALS.REMOVE_CIRCLE,
            global,
            local,
            limitations
        }, manager) as RemoveCircle;

        await createEvent({
            userId: proposerId,
            objectId: RemoveCircle.id,
            type: EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_CREATED,
        }, manager);

        await createCommonFeedObject(EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_CREATED, RemoveCircle.id, manager)

        return RemoveCircle;
    } else {
        throw new CommonError("Governance definition not found", { payload })
    }
};
