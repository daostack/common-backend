import { paymePayInProvider } from "../../../providers/payme/payIn"
import { CreatePaymentPagePayload, LinkObject } from '../../../../shared/interfaces/payments/payme/CreatePaymentPage';

import { createEvent } from '../../../../util/db/eventDbService';
import { EVENT_TYPES } from '../../../../shared/enums/EVENT_TYPES';

import { redis } from "../../../../util/redis";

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

    redis.setex(transaction_id, 600, JSON.stringify({
        userId,
        proposalId,
        commonId,
        sale_price,
        currency
    }), () => console.log(`transaction ${transaction_id} will timeout in 10 minutes`))

    return new Promise((res, rej) => res({ link: paymentPage.sale_url }))
    // save pending transaction in Redis and return link...
}