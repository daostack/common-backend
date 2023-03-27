import { paymePayInProvider } from "../../../providers/payme/payIn";
import { getSellerStoreKey } from '../../../providers/payme/utils';
import { baseUrl } from '../../../../settings';
import { ICreatePaymentPage } from '../../../../shared/interfaces/payments/payme/ICreatePaymentPage';
import { CONTRIBUTION } from "../../../../shared/enums/CONTRIBUTION";
import { SALE_TYPES } from "../../../../shared/enums/payme/SALE_TYPES";
import { Price } from "../../../../shared/schemas/price";
import { CONTRIBUTION_SOURCE_TYPE } from "../../../../shared/enums/CONTRIBUTION_SOURCE_TYPE";
import { commonsDb } from "../../../../commons/db/common";
import { userDb } from "../../../../users/db";
import { getUserFullName } from "../../../../reports/utils/getUserFullName";
import { TransactionManager } from "../../../../util/dbutils/TransactionManager";
import { PaymentsLinksCollection } from "../../../db/payments/paymentLinks/PaymentLinksCollection";


/**
 * creates a payment page (immediate charge when user enters details) with option to save the card in our systems 
 */
export const createPaymentPage = async ({
    price,
    paymentId,
    saveCard,
    contributionType,
    commonId,
    userId,
    contributionSourceType
}: {
    price: Price
    paymentId: string
    saveCard: boolean
    contributionType: CONTRIBUTION
    commonId: string
    userId: string
    contributionSourceType: CONTRIBUTION_SOURCE_TYPE
}, manager?: TransactionManager) => {

    const commonName = (await commonsDb.get(commonId, true, manager)).name
    const userFullName = getUserFullName((await userDb.get(userId, true, manager)))

    const body: ICreatePaymentPage = {
        transaction_id: paymentId,
        ...(contributionType === CONTRIBUTION.ONE_TIME && { capture_buyer: saveCard ? 1 : 0 }),
        sale_price: price.amount,
        currency: price.currency,
        product_name: `Contribution to ${commonName} from ${userFullName}`,
        seller_payme_id: await getSellerStoreKey(),
        sale_return_url: `${baseUrl}/payments/payme/payin/update-payment-status?saveCard=${Number(saveCard)}&contributionType=${contributionType}&contributionSourceType=${contributionSourceType}`,
        ...(contributionType === CONTRIBUTION.MONTHLY && { sale_type: SALE_TYPES.TOKEN })
    }

    logger.notice(`Creating a payment page`, { paymentId, body });

    const { sale_url } = await paymePayInProvider.createPaymentPage(body)

    logger.notice(`Payment page created, will expire in 3600 seconds`, { paymentId });

    await PaymentsLinksCollection.doc(paymentId).set({
        userId,
        commonId,
        price,
        paymentId,
        url: {
            value: sale_url,
            title: `Contribution to ${commonName} from ${userFullName}`
        }
    }, { merge: false })

    return { link: sale_url, paymentId }
}
