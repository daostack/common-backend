import { firestore } from 'firebase-admin';

import { paymePayInProvider } from "../../../providers/payme/payIn"
import { CreatePaymentPagePayload, LinkObject } from '../../../../shared/interfaces/payments/payme/CreatePaymentPage';

import { SALE_TYPES } from '../../../../shared/enums/payme/SALE_TYPES';

import { createEvent } from '../../../../util/db/eventDbService';
import { EVENT_TYPES } from '../../../../shared/enums/EVENT_TYPES';

import { redis } from "../../../../util/redis";

export const createPaymentPage = async (body: CreatePaymentPagePayload): Promise<LinkObject> => {
    
    let sale_type = body.sale_type;

    if (body.sale_type === SALE_TYPES.CHARGE) delete body.sale_type;
    if (body.sale_type === SALE_TYPES.TOKEN) delete body.capture_buyer;

    const paymentPage = await paymePayInProvider.createPaymentPage(body)

    redis.setex(body.transaction_id, 600, JSON.stringify({
        user_id: body.user_id,
        sale_price: body.sale_price,
        currency: body.currency,
        sale_type,
        createdAt: firestore.Timestamp.now()
    }), () => console.log(`transaction "${body.transaction_id}" will timeout in 10 minutes`))

    return new Promise((res, rej) => res({ link: paymentPage.sale_url }))
    // save pending transaction in Redis and return link...
}