import { paymePayInProvider } from "../../../providers/payme/payIn"
import { CreatePaymentPagePayload, LinkObject } from '../../../../shared/interfaces/payments/payme/CreatePaymentPage';

export const createPaymentPage = async (body: CreatePaymentPagePayload): Promise<LinkObject> => {
    const {
        sale_callback_url,
        sale_price,
        seller_payme_id,
        capture_buyer,
        installments,
        transaction_id,
        currency,
        product_name,
        userId,
        proposalId,
        commonId,
    } = body;

    const paymentPage = await paymePayInProvider.createPaymentPage({
        sale_callback_url,
        sale_price,
        seller_payme_id,
        capture_buyer,
        installments,
        transaction_id,
        currency,
        product_name
    })

    return new Promise((res, rej) => res({ link: paymentPage.sale_url }))
    // save pending transaction in Redis and return link...
}