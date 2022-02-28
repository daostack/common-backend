import { v4 } from 'uuid';

import { fundCommonDataValidationSchema } from '../../shared/schemas/fundCommonDataValidationSchema';
import { chargeBuyerTokenRequestValidationSchema } from '../../shared/schemas/chargeBuyerTokenRequestValidationSchema';
import { FundCommonPayload } from '../../shared/types/FundCommonPayload';
import { validate } from '../../util/validate';
import { isCommonMember } from './';
import { commonDb } from '../database';
import { cardDb } from '../../payments/db/cards';
import { STATUS_CODES } from '../../shared/enums/STATUS_CODES';
import { CommonError, UnauthorizedError } from '../../util/errors';
import { IPayment } from '../../shared/interfaces/payments/IPayment';
import { IChargeBuyerTokenRequest } from '../../shared/interfaces/payments/payme/IChargeBuyerTokenRequest';
import { IChargeBuyerTokenResponse } from '../../shared/interfaces/payments/payme/IChargeBuyerTokenResponse';
import { getSellerStoreKey, md5Verification } from '../../payments/providers/payme/utils';
import { paymePayInProvider } from '../../payments/providers/payme/payIn';
import { CURRENCIES } from '../../shared/enums/CURRENCIES';
import { SALE_STATUS } from '../../shared/enums/payme/STATUSES';
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { getPaymentFee } from '../../payments/business/payme/payIn/getPaymentFee';
import { paymentDb } from '../../payments/db/payments';
import { ICreateBuyerTokenPagePayload } from '../../shared/interfaces/payments/payme/ICreateBuyerTokenPage';
import { isCardOwner } from '../../payments/business/isCardOwner';
import { baseUrl } from '../../settings';
import { paymePayInService } from '../../payments/services/payme/payIn';
import { CONTRIBUTIONS } from '../../shared/enums/CONTRIBUTIONS';

interface IFundCommonResponse {
    //if no buyer token exists - 
    //return a link to PayMe iframe page for adding a card details,
    //generate a corresponding buyer token
    //and then charge the newly created card with a sum provided
    link?: string;
    
    //if buyer token exists -
    //charge this token with a sum provided
    //and return back a newly created payment record
    payment?: IPayment;
}

export const fundCommon = async (payload: FundCommonPayload): Promise<IFundCommonResponse> => {
    await validate<FundCommonPayload>(payload, fundCommonDataValidationSchema);

    const { 
        commonId,
        userId,
        cardId,
        fundingType,
        fundingAmount,
        paymentId,
    } = payload;

    const common = await commonDb.get(commonId);

    // Check if the user is member of that common
    if (!isCommonMember(common, userId))
        throw new CommonError('Cannot contribute to a commons that you are not member of', {
            statusCode: STATUS_CODES.Forbidden,
            payload,
            common,
        });

    const card = await cardDb.get(cardId);

    if(!card) {
        //move to a separate procedure
        const body: ICreateBuyerTokenPagePayload = {
            transaction_id: cardId,
            sale_price: fundingAmount,
            currency: CURRENCIES.ILS,
            buyer_perform_validation: true,
            product_name: common.name,
            seller_payme_id: await getSellerStoreKey(),
            sale_callback_url: `${baseUrl}/payments/payme/payin/update-buyer-token-status?isCommonFundingProcess=true&paymentId=${paymentId}`,
            sale_return_url: 'https://storage.googleapis.com/common-daostack.appspot.com/public_img/payment_loader.html',
            capture_buyer: 1,
        };

        logger.notice(`Creating a buyer token creation page & charging then`, { userId, cardId }, { ...body });

        const link = await paymePayInService.createBuyerTokenPage(body, { userId, cardId });

        return { link };
    }

    if (!(await isCardOwner(userId, cardId)))
        throw new CommonError('User is not a card owner', {
            statusCode: STATUS_CODES.Forbidden,
            payload,
        });

    //move to a separate procedure
    const {
        token: buyer_key,
        provider,
    } = card;

    if (provider !== 'PAYME') throw new CommonError('Can only charge PayMe cards.');

    const chargeRequestData: IChargeBuyerTokenRequest = {
        seller_payme_id: await getSellerStoreKey(),
        sale_price: fundingAmount,
        currency: CURRENCIES.ILS,
        product_name: common.name,
        buyer_key,
        transaction_id: v4(),
        market_fee: 0
    };

    await validate(chargeRequestData, chargeBuyerTokenRequestValidationSchema);

    logger.notice('Attempting to charge card - Common\'s funding', { commonId }, chargeRequestData);

    const chargeBuyerTokenResponse: IChargeBuyerTokenResponse = await paymePayInProvider.chargeBuyerToken(chargeRequestData);

    const {
        payme_transaction_id,
        payme_signature,
        payme_sale_id,
        payme_sale_status,
        status_error_code,
        status_error_details
    } = chargeBuyerTokenResponse;

    if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
        logger.error(`[fundCommon chargeBuyerToken] md5 verification failed, discarding update`,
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
    };

    const { fee, error: feeError } = await getPaymentFee(payme_sale_id);

    const payment = await paymentDb.add({
        id: paymentId,
        type: CONTRIBUTIONS.ONE_TIME,
        status: determinePaymentStatus(payme_sale_status),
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
    });

    return { payment };
};
