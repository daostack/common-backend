import { commonsDb } from "../../commons/db/common"
import { userDb } from "../db"
import { FeedItemFollowsSubcollection } from "../db/feedItemFollows/FeedItemFollowsSubcollection"

export const getInbox = async (userId: string) => {
    const user = await userDb.get(userId, true)

    const inbox = (await FeedItemFollowsSubcollection(userId)
        .orderBy('lastActivity', 'desc')
        .limit(10)
        .get())
        .docs.map(doc => doc.data())

    const inboxWithMetadata = await Promise.all(inbox.map(async feedItemFollow => {
        const common = await commonsDb.get(feedItemFollow.commonId, true)

        let parentCommonName;

        if (common?.directParent?.commonId) {
            parentCommonName = (await commonsDb.get(common.directParent.commonId, false))?.name
        }

        return {
            ...feedItemFollow,
            commonName: common?.name,
            parentCommonName,
            commonAvatar: common.image
        }
    }))

    return { inboxWithMetadata, inboxCounter: user.inboxCounter }
}
