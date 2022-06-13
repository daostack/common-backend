import { commonsDb } from '../../../commons/db';
import { ProposalsCollection, proposalsDb } from '../../db';
import { env } from '../../../shared/configs/env';
import { CreateRequestToJoinPayload } from '../../../shared/types/CreateRequestToJoinPayload';
import { Nullable } from '../../../shared/types/Nullable';
import { IJoinRequestProposal } from '../../../shared/interfaces/proposals/IJoinRequestProposal';
import { IProposalLink } from '../../../shared/interfaces/proposals/IProposalLink';
import { STATUS_CODES } from '../../../shared/enums/STATUS_CODES';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { CurrencySymbols } from '../../../shared/enums/CURRENCIES';
import { PROPOSAL_TYPES } from '../../../shared/enums/PROPOSAL_TYPES';
import { isTest } from '../../../util/environment';
import {
    CommonError,
    NotFoundError,
} from '../../../util/errors';
import { isCardOwner } from '../../../payments/business/isCardOwner';
import { isCommonMember } from '../../../commons/business';
import { createEvent } from '../../../util/db/eventDbService';

/**
 * Creates new join request based on the provided payload
 *
 * @throws { CommonError } - If the user is already member of that common
 * @throws { CommonError } - If the provided funding is less than the minimum for the common
 *
 * @param payload
 */
export const createJoinProposal = async (payload: CreateRequestToJoinPayload): Promise<IJoinRequestProposal> => {
    const {
        commonId,
        proposerId,
        cardId,
        funding,
        description,
        links,
        ipAddress,
    } = payload;

    // Acquire the required data
    const common = await commonsDb.get(commonId);

    // @todo Make it work without difference for running in test mode
    // Check if the card is owned by the user (only if not in tests)
    if (cardId)
        if (
            !isTest &&
            funding > 0 &&
            !(await isCardOwner(proposerId, cardId))
        ) throw new NotFoundError(cardId, 'card');// Dont let them know if that card exists. It is just 'NotFound' even

    // Check if the user is already member of that common
    if (isCommonMember(common, proposerId))
        throw new CommonError(
            'User tried to create join request in common, that is a member of',
            {
                userMessage: 'Cannot create join request for commons, that you are a member of',
                statusCode: STATUS_CODES.BadRequest,

                payload,
            },
        );

    if (
        (common.metadata.minFeeToJoin > funding)
        && (
            !common.metadata.zeroContribution
            || (funding !== 0)
        )
    ) throw new CommonError(
        'The funding cannot be less than the minimum required funding',
        {
            userMessage: `Your join request cannot be created, because the min fee to join is ${CurrencySymbols.SHEKEL}${(common.metadata.minFeeToJoin / 100).toFixed(2)}, but you provided ${CurrencySymbols.SHEKEL}${(funding / 100).toFixed(2)}`,
            statusCode: STATUS_CODES.BadRequest,

            payload,
        }
    );

    // Check if the user has ongoing join request
    const activeUserJoinRequest = await ProposalsCollection.
        where('proposerId', '==', proposerId)
        .where('commonId', '==', commonId)
        .where('state', '==', 'countdown')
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
    const joinRequest = await proposalsDb.add(
        {
            proposerId,
            commonId,

            type: PROPOSAL_TYPES.JOIN_REQUEST,

            description: {
                description,
                links: (links as Nullable<IProposalLink[]>) || [],
            },

            join: {
                ip: ipAddress,
                cardId,
                funding,
                fundingType: common.metadata.contributionType,
                payments: [],
            },

            countdownPeriod: env.durations.join.countdownPeriod,
            quietEndingPeriod: env.durations.join.quietEndingPeriod,
            messageCount: 0,
        }
    );

    // Link the card to the proposal
    if (!isTest) {
        // await assignCardToProposal(joinRequest.join.cardId, joinRequest.id);
        // @todo Do the opposite: add the card id to the proposal
    }

    // Create event
    await createEvent({
        userId: proposerId,
        objectId: joinRequest.id,
        type: EVENT_TYPES.REQUEST_TO_JOIN_CREATED,
    });

    return joinRequest as IJoinRequestProposal;
};
