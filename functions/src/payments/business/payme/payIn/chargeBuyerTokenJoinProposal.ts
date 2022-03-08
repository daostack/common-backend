import { v4 } from "uuid";
import { validate } from '../../../../util/validate';
import { ArgumentError, UnauthorizedError, NotFoundError, CommonError } from "../../../../util/errors";
import { paymePayInProvider } from "../../../providers/payme/payIn";
import { getSellerStoreKey, md5Verification } from '../../../providers/payme/utils';
import { proposalDb } from "../../../../proposals/database";
import { userDb } from "../../../../users/database";
import { paymentDb } from "../../../db/payments";
import { commonDb } from "../../../../common/database";
import { cardDb } from "../../../db/cards";
import { CURRENCIES } from "../../../../shared/enums/CURRENCIES";
import { IJoinRequestProposal } from "../../../../shared/interfaces/IJoinRequestProposal";
import { IChargeBuyerTokenResponse } from "../../../../shared/interfaces/payments/payme/IChargeBuyerTokenResponse";
import { IChargeBuyerTokenRequest } from "../../../../shared/interfaces/payments/payme/IChargeBuyerTokenRequest";
import { chargeBuyerTokenRequestValidationSchema } from '../../../../shared/schemas/chargeBuyerTokenRequestValidationSchema';
import { PAYMENT_STATUSES } from "../../../../shared/enums/PAYMENT_STATUSES";
import { SALE_STATUS } from "../../../../shared/enums/payme/STATUSES";
import { IPayment } from "../../../../shared/interfaces/payments/IPayment";
import { PROPOSAL_TYPES } from '../../../../shared/enums/PROPOSAL_TYPES';
import { getPaymentFee } from "./getPaymentFee";
import { CONTRIBUTION_SOURCE_TYPE } from "../../../../shared/enums/CONTRIBUTION_SOURCE_TYPE";


interface ChargeJoinProposalPayload {
    proposalId?: string
    subscriptionId?: string
    amount: number,
}

export const chargeBuyerTokenJoinProposal = async ({ proposalId, subscriptionId, amount }: ChargeJoinProposalPayload): Promise<IPayment> => {

    const proposal = await proposalDb.getProposal(proposalId);

    if (proposal.type !== PROPOSAL_TYPES.JOIN_REQUEST) throw new ArgumentError('Proposal type is not join.');

    const { join: { cardId }, commonId: proposalCommonId, proposerId } = proposal as IJoinRequestProposal;

    const { token: buyer_key, ownerId, provider } = await cardDb.get(cardId);

    if (provider !== 'PAYME') throw new CommonError('Can only charge PayMe cards.');

    const user = await userDb.get(ownerId);

    if (!user) throw new NotFoundError("Card owner", ownerId)

    const { name: commonName } = await commonDb.get(proposalCommonId);

    const data: IChargeBuyerTokenRequest = {
        seller_payme_id: await getSellerStoreKey(),
        sale_price: amount,
        currency: CURRENCIES.ILS,
        product_name: commonName,
        buyer_key,
        transaction_id: v4(),
        market_fee: 0
    }

    await validate(data, chargeBuyerTokenRequestValidationSchema);

    logger.notice('Attempting to charge card - Join proposal', { proposalId }, data);

    const chargeBuyerTokenResponse: IChargeBuyerTokenResponse = await paymePayInProvider.chargeBuyerToken(data);

    const {
        payme_transaction_id,
        payme_signature,
        payme_sale_id,
        payme_sale_status,
        status_error_code,
        status_error_details
    } = chargeBuyerTokenResponse;

    if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
        logger.error(`[chargeBuyerToken] md5 verification failed, discarding update`,
            { proposalId }, chargeBuyerTokenResponse);
        throw new UnauthorizedError()
    };

    const determinePaymentStatus = (provider_payment_status) => {
        switch (provider_payment_status) {
            case SALE_STATUS.COMPLETED:
                logger.info(`[chargeBuyerToken] Payment confirmed!`,
                    { proposalId }, chargeBuyerTokenResponse);
                return PAYMENT_STATUSES.CONFIRMED
            default:
                logger.error(`[chargeBuyerToken] Payment failed!`,
                    { proposalId }, chargeBuyerTokenResponse);
                return PAYMENT_STATUSES.FAILED
        }
    }

    const { fee, error: feeError } = await getPaymentFee(payme_sale_id);

    return await paymentDb.add({
        type: 'one-time',
        status: determinePaymentStatus(payme_sale_status),
        amount: {
            amount,
            currency: CURRENCIES.ILS
        },
        fees: {
            amount: fee,
            currency: CURRENCIES.ILS,
            ...(feeError && { error: feeError })
        },
        source: {
            id: cardId,
            saleId: payme_sale_id,
            provider: 'PAYME'
        },
        proposalId,
        commonId: proposalCommonId,
        userId: proposerId,
        paymentMethod: 'card',
        ...(
            status_error_code && {
                error: {
                    code: status_error_code,
                    details: status_error_details
                }
            }
        ),
        subscriptionId,
        contributionSourceType: CONTRIBUTION_SOURCE_TYPE.JOIN_PROPOSAL
    });
}
