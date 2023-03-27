import { v4 } from "uuid";
import { UnauthorizedError, NotFoundError, CommonError } from "../../util/errors";
import { paymePayInProvider } from "../providers/payme/payIn";
import { getSellerStoreKey, md5Verification } from '../providers/payme/utils';
import { userDb } from "../../users/db";
import { paymentDb } from "../db/payments";
import { commonsDb } from "../../commons/db/common";
import { IChargeBuyerTokenResponse } from "../../shared/interfaces/payments/payme/IChargeBuyerTokenResponse";
import { IChargeBuyerTokenRequest } from "../../shared/interfaces/payments/payme/IChargeBuyerTokenRequest";
import { chargeBuyerTokenRequestValidationSchema } from '../../shared/schemas/chargeBuyerTokenRequest';
import { determinePaymentStatus } from "../utils";
import { Payment } from "../../shared/interfaces/payments/Payment";
import { getPaymentFee } from "./payme/payIn/getPaymentFee";
import { CONTRIBUTION_SOURCE_TYPE } from "../../shared/enums/CONTRIBUTION_SOURCE_TYPE";
import { Price } from "../../shared/schemas/price";
import { PAYMENT_STATUSES } from "../../shared/enums/PAYMENT_STATUSES";
import { createEvent } from "../../util/dbutils/eventDbService";
import { EVENT_TYPES } from "../../shared/enums/EVENT_TYPES";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { createCommonFeedObject } from "../../commons/business/createCommonFeedObject";
import { cardDb } from "../db/cards";
import { TransactionManager } from "src/util/dbutils/TransactionManager";


interface CreatePayment {
    subscriptionId?: string
    commonId: string
    price: Price,
    userId: string,
    proposalId?: string,
    paymentId?: string,
    contributionSourceType: CONTRIBUTION_SOURCE_TYPE
}

export const createPayment = async (
    {
        subscriptionId,
        commonId,
        price,
        userId,
        proposalId,
        paymentId,
        contributionSourceType
    }: CreatePayment,
    manager?: TransactionManager
): Promise<Payment> => {

    const card = await cardDb.getOfUser(userId, manager);

    if (!card.exists) throw new NotFoundError('card');

    const { token: buyer_key, provider } = card.data();

    if (provider !== 'PAYME') throw new CommonError('Can only charge PayMe cards.');

    const user = await userDb.get(userId, true, manager);

    if (!user) throw new NotFoundError("Card owner", userId)

    const { name: commonName } = await commonsDb.get(commonId, true, manager);
    const userFullName = getUserFullName(user)

    const data: IChargeBuyerTokenRequest = {
        seller_payme_id: await getSellerStoreKey(),
        sale_price: price.amount,
        currency: price.currency,
        product_name: `Contribution to ${commonName} from ${userFullName}`,
        buyer_key,
        transaction_id: v4(),
        market_fee: 0
    }

    const validatedData = await chargeBuyerTokenRequestValidationSchema.validate(data);

    logger.notice('Attempting to charge card - Common immediate contribution', { commonId }, validatedData);

    const chargeBuyerTokenResponse: IChargeBuyerTokenResponse = await paymePayInProvider.chargeBuyerToken(validatedData);

    const {
        payme_transaction_id,
        payme_signature,
        payme_sale_id,
        payme_sale_status,
        status_error_code,
        status_error_details,
        currency
    } = chargeBuyerTokenResponse;

    if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
        logger.error(`[chargeBuyerToken] md5 verification failed, discarding update`,
            { commonId }, chargeBuyerTokenResponse);
        throw new UnauthorizedError()
    };

    const { fee, error: feeError } = await getPaymentFee(payme_sale_id);

    const payment = await paymentDb.add({
        type: 'one-time',
        status: determinePaymentStatus({ providerPaymentStatus: payme_sale_status, details: { chargeBuyerTokenResponse, commonId } }),
        price,
        ...(proposalId && { proposalId }),
        fees: {
            amount: fee,
            currency,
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
            Number(status_error_code) && {
                error: {
                    code: status_error_code,
                    details: status_error_details || 'No details'
                }
            }
        ),
        ...(subscriptionId && { subscriptionId }),
        contributionSourceType
    }, paymentId, manager);

    if (payment.status === PAYMENT_STATUSES.CONFIRMED) {
        await createEvent({
            type: EVENT_TYPES.PAYMENT_CONFIRMED,
            objectId: payment.id,
            userId: payment.userId
        }, manager);

        await createCommonFeedObject(EVENT_TYPES.PAYMENT_CONFIRMED, payment.id, manager)

    } else {
        await createEvent({
            type: EVENT_TYPES.PAYMENT_FAILED,
            objectId: payment.id,
            userId: payment.userId
        }, manager);
    }

    return payment;
}
