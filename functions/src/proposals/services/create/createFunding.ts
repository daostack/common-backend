import { isCommonMember } from '../../../commons/business';
import { commonsDb } from '../../../commons/db';
import { env } from '../../../shared/configs/env';
import { STATUS_CODES } from '../../../shared/enums/STATUS_CODES';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { PROPOSAL_TYPES } from '../../../shared/enums/PROPOSAL_TYPES';
import { createEvent } from '../../../util/db/eventDbService';
import { CommonError } from '../../../util/errors';
import { Nullable } from '../../../shared/types/Nullable';
import { proposalsDb } from '../../db';
import { IFundingRequestProposal } from '../../../shared/interfaces/proposals/IFundingRequestProposal';
import { IProposalFile } from '../../../shared/interfaces/proposals/IProposalFile';
import { IProposalImage } from '../../../shared/interfaces/proposals/IProposalImage';
import { IProposalLink } from '../../../shared/interfaces/proposals/IProposalLink';
import { CreateFundingProposalPayload } from '../../../shared/types/CreateFundingProposalPayload';
import { BankAccountDetailsDb } from '../../../payments/db/bankAccountDetails';
import { sellerDb } from '../../../payments/db/sellers'
import { SELLER_STATUSES } from '../../../shared/enums/SELLER_STATUSES';
import { ERROR_CODES } from '../../../shared/enums/ERROR_CODES';

export const createFundingProposal = async (payload: CreateFundingProposalPayload): Promise<IFundingRequestProposal> => {
    const {
        commonId,
        proposerId,
        title,
        description,
        links,
        images,
        files,
        amount,
    } = payload;

    // Acquire the necessary data
    const common = await commonsDb.get(commonId);

    // Check if user is member of the common
    if (!isCommonMember(common, proposerId))
        throw new CommonError(
            'User tried to create funding request in common, that he is not part of',
            {
                statusCode: STATUS_CODES.Forbidden,
                userMessage: 'You can only create funding requests in commons, that you are part of',
                commonId: common.id,
                userId: proposerId,
            }
        );

    if ( amount > 0 ) {
      const bankAccountDetails = await BankAccountDetailsDb.get(proposerId)
      if ( !bankAccountDetails ) throw new CommonError("can't create funding proposal without bank account details", { payload })
    }

    const seller = await sellerDb.get( { userId: proposerId }, false )
    if ( seller?.status == SELLER_STATUSES.REJECTED ) {
        throw new CommonError("cant create funding proposal since the seller is rejected", { payload, errorCode: ERROR_CODES.PayMeErrorSellerRejected })
    }

    // Create the funding proposal
    const fundingProposal = await proposalsDb.add({
        proposerId,
        commonId,

        type: PROPOSAL_TYPES.FUNDING_REQUEST,

        description: {
            title,
            description,
            links: links as Nullable<IProposalLink[]> || [],
            images: images as Nullable<IProposalImage[]> || [],
            files: files as Nullable<IProposalFile[]> || [],
        },

        fundingRequest: {
            amount,
            funded: false,
        },

        countdownPeriod: env.durations.funding.countdownPeriod,
        quietEndingPeriod: env.durations.funding.quietEndingPeriod,
        payoutDocs: [],
        messageCount: 0,
    });

    await createEvent({
        userId: proposerId,
        objectId: fundingProposal.id,
        type: EVENT_TYPES.FUNDING_REQUEST_CREATED,
    });

    return fundingProposal as IFundingRequestProposal;
};
