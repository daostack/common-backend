import { paymePayInProvider } from "../../../providers/payme/payIn";
import { getSellerStoreKey } from '../../../providers/payme/utils';
import { baseUrl } from '../../../../settings';
import { ICreatePaymentPage } from '../../../../shared/interfaces/payments/payme/ICreatePaymentPage';
import { ICreatePaymentPageRedisRecord } from '../../../../shared/interfaces/payments/payme/ICreatePaymentPageRedisRecord';
import { CONTRIBUTION } from "../../../../shared/enums/CONTRIBUTION";
import { redis } from "../../../../util/redis";
import { SALE_TYPES } from "../../../../shared/enums/payme/SALE_TYPES";
import { CURRENCIES } from "../../../../shared/enums/CURRENCIES";


/**
 * creates a payment page (immediate charge when user enters details) with option to save the card in our systems 
 */
export const createPaymentPage = async ({
    amount,
    paymentId,
    saveCard,
    contributionType,
    commonId,
    userId,
}: {
    amount: number
    paymentId: string
    saveCard: boolean
    contributionType: CONTRIBUTION
    commonId: string
    userId: string
}) => {

    const body: ICreatePaymentPage = {
        transaction_id: paymentId,
        ...(contributionType === CONTRIBUTION.ONE_TIME && { capture_buyer: saveCard ? 1 : 0 }),
        sale_price: amount,
        currency: CURRENCIES.ILS,
        product_name: 'Contribution to Common',
        seller_payme_id: await getSellerStoreKey(),
        sale_callback_url: `${baseUrl}/payments/payme/payin/update-payment-status?saveCard=${Number(saveCard)}&contributionType=${contributionType}`,
        sale_return_url: 'https://storage.googleapis.com/common-daostack.appspot.com/public_img/payment_loader.html',
        ...(contributionType === CONTRIBUTION.MONTHLY && { sale_type: SALE_TYPES.TOKEN })
    }

    logger.notice(`Creating a payment page`, { paymentId, body });

    const { sale_url } = await paymePayInProvider.createPaymentPage(body)

    logger.notice(`Payment page created, will expire in 1800 seconds`, { paymentId });

    const redisRecord : ICreatePaymentPageRedisRecord = { userId, commonId, amount }

    await redis.setex('payment-' + paymentId, 1800, JSON.stringify(redisRecord));

    return { link: sale_url, paymentId }
}
