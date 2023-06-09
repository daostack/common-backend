import { Timestamp } from 'firebase-admin/firestore';
import dayjs from 'dayjs';
import { proposalsDb } from '../../db/proposals';
import { EVENT_TYPES , PROPOSALS } from '../../../shared/enums';
import { CreateCircleArgs } from '../../../shared/schemas';
import { createEvent } from '../../../util/db';
import { governanceDb } from '../../../governance/db';
import { CreateCircle, ProposalResolutionType } from '../../../shared/interfaces';
import { CommonError } from '../../../util/errors';
import { validateCreateCircle } from '../../business/proposals/validateCreateCircle';
import { createCommonFeedObject } from '../../../commons/business/createCommonFeedObject';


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
        includeInProposals,
        circleVisibility,
    } = payload;

    const governance = await governanceDb.get({ commonId }, true)

    validateCreateCircle(governance, payload)

    if (governance?.proposals?.CREATE_CIRCLE) {
        const { proposals: { CREATE_CIRCLE: { global, local, limitations } } } = governance;
        const createCircleAction = await proposalsDb.add({
            data: {
                votingExpiresOn: global.discussionDuration ? null : Timestamp.fromDate(dayjs().add(global.votingDuration, 'h').toDate()),
                discussionExpiresOn: global.discussionDuration ? Timestamp.fromDate(dayjs().add(global.discussionDuration, 'h').toDate()) : null,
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
                    includeInProposals,
                    circleVisibility,
                },
            },
            local,
            limitations,
            global,
            type: PROPOSALS.CREATE_CIRCLE,
            resolutionType: ProposalResolutionType.WAIT_FOR_EXPIRATION,
        }) as CreateCircle;

        await createEvent({
            userId: proposerId,
            objectId: createCircleAction.id,
            type: EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_CREATED,
        });

        await createCommonFeedObject(EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_CREATED, createCircleAction.id)

        return createCircleAction;
    } else {
        throw new CommonError("Governance definition not found", { payload })
    }


};
