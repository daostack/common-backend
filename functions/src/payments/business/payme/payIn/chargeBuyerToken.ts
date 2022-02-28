import { v4 } from "uuid";
import { validate } from '../../../../util/validate';
import { ArgumentError, UnauthorizedError, NotFoundError, CommonError } from "../../../../util/errors";
import { paymePayInProvider } from "../../../providers/payme/payIn";
import { getSellerStoreKey, md5Verification } from '../../../providers/payme/utils';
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
import { IProposal } from "../../../../shared/interfaces/IProposal";
import { ICommon } from "../../../../shared/interfaces/ICommon";
import { PROPOSAL_TYPES } from '../../../../shared/enums/PROPOSAL_TYPES';
import { CONTRIBUTIONS } from "../../../../shared/enums/CONTRIBUTIONS";
import { SUBSCRIPTION_BASE } from '../../../../shared/enums/SUBSCRIPTION_BASE';
import { getPaymentFee } from "./getPaymentFee";

interface IChargeBuyerTokenPayload {
    proposal?: IProposal;
    common?: ICommon;
    subscriptionId?: string;
}

const determinePaymentStatus = (chargeBuyerTokenResponse, provider_payment_status) => {
    switch (provider_payment_status) {
        case SALE_STATUS.COMPLETED:
            logger.info(`[chargeBuyerToken] Payment confirmed!`, chargeBuyerTokenResponse);
            return PAYMENT_STATUSES.CONFIRMED
        default:
            logger.error(`[chargeBuyerToken] Payment failed!`, chargeBuyerTokenResponse);
            return PAYMENT_STATUSES.FAILED
    }
};

export const chargeBuyerToken = async (
    subscriptionBase: SUBSCRIPTION_BASE,
    contributionType: CONTRIBUTIONS,
    payload: IChargeBuyerTokenPayload
): Promise<IPayment> => {
    let data: IChargeBuyerTokenRequest;
    let fundingAmount: number;
    let userId: string;
    let cardId: string;
    let commonId: string;
    let proposalId: string;

    if (subscriptionBase === SUBSCRIPTION_BASE.PROPOSAL) {
        const { proposal } = payload;

        if (!proposal || !proposal.id) {
            throw new CommonError('[chargeBuyerToken]: corresponding proposal isn\'t provided');
        }

        if (proposal.type !== PROPOSAL_TYPES.JOIN_REQUEST) throw new ArgumentError('Proposal type is not join.');

        const { join } = proposal as IJoinRequestProposal;

        fundingAmount = join.funding;
        cardId = join.cardId;
        userId = proposal.proposerId;
        commonId = proposal.commonId;
        proposalId = proposal.id;

        const { token: buyer_key, ownerId, provider } = await cardDb.get(cardId);

        if (provider !== 'PAYME') throw new CommonError('Can only charge PayMe cards.');

        const user = await userDb.get(ownerId);

        if (!user) throw new NotFoundError("Card owner", ownerId)

        const { name: commonName } = await commonDb.get(commonId);

        data = {
            seller_payme_id: await getSellerStoreKey(),
            sale_price: fundingAmount,
            currency: CURRENCIES.ILS,
            product_name: commonName,
            buyer_key,
            transaction_id: v4(),
            market_fee: 0
        };
    }

    await validate(data, chargeBuyerTokenRequestValidationSchema);

    logger.notice(
        `Attempting to charge card - ${subscriptionBase === SUBSCRIPTION_BASE.PROPOSAL ? 'Join proposal' : 'Common\'s funding'}`,
        data
    );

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
        logger.error(`[chargeBuyerToken] md5 verification failed, discarding update`, chargeBuyerTokenResponse);
        throw new UnauthorizedError()
    };

    const { fee, error: feeError } = await getPaymentFee(payme_sale_id);
    const { subscriptionId } = payload;

    const payment = await paymentDb.add({
        type: contributionType,
        status: determinePaymentStatus(chargeBuyerTokenResponse, payme_sale_status),
        amount: {
            amount: fundingAmount,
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
        ...(proposalId && { proposalId }),
        ...(subscriptionId && { subscriptionId }),
        commonId,
        userId,
        paymentMethod: 'card',
        ...(
            status_error_code && {
                error: {
                    code: status_error_code,
                    details: status_error_details
                }
            }
        ),
    });

    return payment;
}
