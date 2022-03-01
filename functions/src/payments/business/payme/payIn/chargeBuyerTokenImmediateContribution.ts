import { v4 } from "uuid";
import { validate } from '../../../../util/validate';
import { UnauthorizedError, NotFoundError, CommonError } from "../../../../util/errors";
import { paymePayInProvider } from "../../../providers/payme/payIn";
import { getSellerStoreKey, md5Verification } from '../../../providers/payme/utils';
import { userDb } from "../../../../users/database";
import { paymentDb } from "../../../db/payments";
import { commonDb } from "../../../../common/database";
import { CardCollection } from "../../../db/cards";
import { CURRENCIES } from "../../../../shared/enums/CURRENCIES";
import { IChargeBuyerTokenResponse } from "../../../../shared/interfaces/payments/payme/IChargeBuyerTokenResponse";
import { IChargeBuyerTokenRequest } from "../../../../shared/interfaces/payments/payme/IChargeBuyerTokenRequest";
import { chargeBuyerTokenRequestValidationSchema } from '../../../../shared/schemas/chargeBuyerTokenRequestValidationSchema';
import { PAYMENT_STATUSES } from "../../../../shared/enums/PAYMENT_STATUSES";
import { SALE_STATUS } from "../../../../shared/enums/payme/STATUSES";
import { IPayment } from "../../../../shared/interfaces/payments/IPayment";
import { getPaymentFee } from "./getPaymentFee";
import { CONTRIBUTION_SOURCE_TYPE } from "../../../../shared/enums/CONTRIBUTION_SOURCE_TYPE";


interface ChargeCommonImmediateContributionPayload {
    subscriptionId?: string
    commonId?: string
    amount: number,
    userId?: string
}

export const chargeBuyerTokenImmediateContribution = async ({ subscriptionId, commonId, amount, userId }: ChargeCommonImmediateContributionPayload): Promise<IPayment> => {

    const [card] = (await CardCollection.where('ownerId', '==', userId).get()).docs;

    if (!card.exists) throw new NotFoundError('card');

    const { token: buyer_key, provider } = card.data();

    if (provider !== 'PAYME') throw new CommonError('Can only charge PayMe cards.');

    const user = await userDb.get(userId);

    if (!user) throw new NotFoundError("Card owner", userId)

    const { name: commonName } = await commonDb.get(commonId);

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

    logger.notice('Attempting to charge card - Common immediate contribution', { commonId }, data);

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
            { commonId }, chargeBuyerTokenResponse);
        throw new UnauthorizedError()
    };

    const determinePaymentStatus = (provider_payment_status) => {
        switch (provider_payment_status) {
            case SALE_STATUS.COMPLETED:
                logger.info(`[chargeBuyerToken] Payment confirmed!`,
                    { commonId }, chargeBuyerTokenResponse);
                return PAYMENT_STATUSES.CONFIRMED
            default:
                logger.error(`[chargeBuyerToken] Payment failed!`,
                    { commonId }, chargeBuyerTokenResponse);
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
            id: card.id,
            saleId: payme_sale_id,
            provider: 'PAYME'
        },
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
        subscriptionId,
        contributionSourceType: CONTRIBUTION_SOURCE_TYPE.JOIN_PROPOSAL
    });
}
