import { Timestamp } from "firebase-admin/firestore"
import { commonsDb } from "../../commons/db/common"
import { userDb } from "../db"
import { FeedItemFollowsSubcollection } from "../db/feedItemFollows/FeedItemFollowsSubcollection"
import { commonFeedDb } from "../../commons/db/commonFeed"
import { isDefined } from "../../util/isDefined"

export const getInbox = async (userId: string, { startAfter, limit = 10 }: { startAfter: Timestamp | undefined, limit: number | undefined }) => {
    const user = await userDb.get(userId, true)

    let inboxQuery = FeedItemFollowsSubcollection(userId)
        .orderBy('lastActivity', 'desc')

    if (startAfter) {
        inboxQuery = inboxQuery.startAfter(startAfter);
    }

    const inbox = (await inboxQuery.limit(limit).get()).docs.map(item => item.data())

    const inboxWithMetadata = await Promise.all(
        inbox.map(async (feedItemFollow) => {
            const common = await commonsDb.get(feedItemFollow.commonId, true)

            let parentCommonName

            if (common?.directParent?.commonId) {
                parentCommonName = (await commonsDb.get(common.directParent.commonId, false))?.name
            }

            const feedItem = await commonFeedDb.getByObjectId(feedItemFollow.feedItemId, feedItemFollow.commonId, false)

            if (!feedItem) {
                return undefined
            }

            return {
                ...feedItemFollow,
                feedItem,
                commonName: common?.name,
                parentCommonName,
                commonAvatar: common.image,
            }
        })
    ).then((results) => results.filter(isDefined))


    const firstDocTimestamp = inboxWithMetadata[0]?.lastActivity || null;
    const lastDocTimestamp =
        inboxWithMetadata[inboxWithMetadata.length - 1]?.lastActivity || null;



    return {
        inboxWithMetadata,
        inboxCounter: user.inboxCounter,
        firstDocTimestamp,
        lastDocTimestamp,
        count: inboxWithMetadata.length,
        hasMore: inboxWithMetadata.length === limit,
    }
}
