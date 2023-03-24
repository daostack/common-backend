import { paymePayInProvider } from "../../../providers/payme/payIn"
import { ICreatePaymentPage } from "../../../../shared/interfaces/payments/payme/ICreatePaymentPage"
import { PaymentsLinksCollection } from "../../../db/payments/paymentLinks/PaymentLinksCollection";
interface CreatePaymentPage {
    userId: string
    cardId: string
}

export const createBuyerTokenPage = async (body: ICreatePaymentPage, { userId, cardId }: CreatePaymentPage) => {
    const { sale_url } = await paymePayInProvider.createPaymentPage(body)

    await PaymentsLinksCollection.doc(cardId).set({
        userId,
        paymentId: cardId,
        url: {
            value: sale_url,
            title: `Buyer token page`
        }
    }, { merge: false })

    logger.notice(`[createBuyerToken] new pending transaction, timeout in 30 minutes`, { userId, cardId });

    return sale_url;
}
