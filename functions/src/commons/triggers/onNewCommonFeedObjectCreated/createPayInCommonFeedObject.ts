import { paymentDb } from "../../../payments/db/payments"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { commonFeedDb } from "../../db/commonFeed"


export const createPayInCommonFeedObject = async (paymentId: string) => {
    const payment = await paymentDb.get(paymentId, true)

    await commonFeedDb.add({
        userId: payment.userId,
        createdAt: payment.createdAt,
        data: {
            type: FeedObjectTypes.PayIn,
            id: payment.id
        },
        circleVisibility: []
    }, payment.commonId)
}