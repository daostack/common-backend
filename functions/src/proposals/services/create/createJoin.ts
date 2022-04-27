import { commonsDb } from '../../../commons/db';
import { ProposalsCollection, proposalsDb } from '../../db';
import { CreateRequestToJoinPayload } from '../../../shared/types/CreateRequestToJoinPayload';
import { MemberAdmittance } from '../../../shared/interfaces/governance/proposals/MemberAdmittance';
import { STATUS_CODES } from '../../../shared/enums/STATUS_CODES';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { PROPOSAL_TYPES } from '../../../shared/enums/PROPOSAL_TYPES';
import {
    CommonError,
} from '../../../util/errors';
import { isCommonMember } from '../../../commons/business';
import { createEvent } from '../../../util/db/eventDbService';
import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { governanceDb } from '../../../governance/db';


export const createJoinProposal = async (payload: CreateRequestToJoinPayload): Promise<MemberAdmittance> => {
    const { commonId, proposerId } = payload;

    const common = await commonsDb.get(commonId);

    const { proposals: { MEMBER_ADMITTANCE: { global, local, limitations } } } = await governanceDb.get({ commonId })

    if (isCommonMember(common, proposerId))
        throw new CommonError(
            'User tried to create join request in common, that is a member of',
            {
                userMessage: 'Cannot create join request for commons, that you are a member of',
                statusCode: STATUS_CODES.BadRequest,

                payload,
            },
        );

    // Check if the user has ongoing join request
    const activeUserJoinRequest = await ProposalsCollection.
        where('proposerId', '==', proposerId)
        .where('commonId', '==', commonId)
        .where('state', '==', PROPOSAL_STATE.COUNTDOWN)
        .where('type', '==', PROPOSAL_TYPES.JOIN_REQUEST)
        .get();

    if (!activeUserJoinRequest.empty)
        throw new CommonError(
            'User with ongoing join request tried to create new one',
            {
                userMessage: 'You can only have one active join request per common',
                statusCode: STATUS_CODES.BadRequest,
                activeUserJoinRequest
            }
        );

    // Create the document and save it
    const joinRequest: MemberAdmittance = await proposalsDb.add({
        args: {
            commonId,
            userId: proposerId,
            proposerId
        },
        local,
        global,
        limitations
    });

    // Create event
    await createEvent({
        userId: proposerId,
        objectId: joinRequest.id,
        type: EVENT_TYPES.REQUEST_TO_JOIN_CREATED,
    });

    return joinRequest;
};
