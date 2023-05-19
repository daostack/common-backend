// @ts-nocheck
import { v4 } from "uuid";
import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums/COLLECTIONS";
import { FeedItemFollow } from "../../shared/interfaces/user/FeedItemFollow";
import { doc } from 'firebase-admin/firestore'

const migration = async () => {
    const feedItemFollows = (await db.collectionGroup(SUBCOLLECTIONS.FeedItemFollows).get()).docs
    const batch = db.batch()

    await Promise.all(feedItemFollows.map(async follow => {
        const followData = follow.data() as FeedItemFollow

        batch.set(doc(db, COLLECTIONS.Users, followData.userId, SUBCOLLECTIONS.Inbox, v4()), {
            type: 'FeedItemFollow',
            itemId: followData.id,
            updatedAt: followData.updatedAt,
        })
    }))
    await batch.commit()
}

(async () => {
    await migration()
})()