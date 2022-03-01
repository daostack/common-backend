import { paymePayInProvider } from "../../../providers/payme/payIn";
import { getSellerStoreKey } from '../../../providers/payme/utils';
import { baseUrl } from '../../../../settings';
import { ICreatePaymentPage } from '../../../../shared/interfaces/payments/payme/ICreatePaymentPage';
import { CONTRIBUTION } from "../../../../shared/enums/CONTRIBUTION";
import { redis } from "../../../../util/redis";

export const createPaymentPage = async ({
    amount,
    paymentId,
    saveCard,
    contributionType,
    commonId
}: {
    amount: number
    paymentId: string
    saveCard: boolean
    contributionType: CONTRIBUTION
    commonId: string
}) => {

    const body: ICreatePaymentPage = {
        transaction_id: paymentId,
        capture_buyer: saveCard ? 1 : 0,
        sale_price: amount,
        buyer_perform_validation: true,
        product_name: 'Contribution to Common',
        seller_payme_id: await getSellerStoreKey(),
        sale_callback_url: `${baseUrl}/payments/payme/payin/update-payment-status?saveCard=${saveCard}&contributionType=${contributionType}`,
        sale_return_url: 'https://storage.googleapis.com/common-daostack.appspot.com/public_img/payment_loader.html'
    }

    logger.notice(`Creating a payment page`, { paymentId });

    const { sale_url } = await paymePayInProvider.createPaymentPage(body)

    logger.notice(`Payment page created, will expire in 1800 seconds`, { paymentId });

    await redis.setex(paymentId, 1800, commonId);

    return { link: sale_url, paymentId }
}
