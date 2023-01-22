import { paymentDb } from "../../../payments/db/payments"
import { FeedObjectTypes } from "../../../shared/interfaces/commons/CommonFeedObject"
import { commonFeedDb } from "../../db/commonFeed"


export const createPayInCommonFeedObject = async (paymentId: string) => {
    const {
        userId,
        id,
        commonId,
        createdAt,
        type: paymentType,
        price,
    } = await paymentDb.get(paymentId, true)

    await commonFeedDb.add({
        userId,
        createdAt,
        data: {
            type: FeedObjectTypes.PayIn,
            id,
            paymentType,
            price,
            discussionId: null
        },
        circleVisibility: []
    }, commonId)
}