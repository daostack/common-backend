import { v4 } from "uuid";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums/COLLECTIONS";
import { db } from "../util";
import { FeedItemFollow } from "../shared/interfaces/user/FeedItemFollow";

const migration = async () => {
    const batch = db.batch();

    (await db.collectionGroup(SUBCOLLECTIONS.FeedItemFollows).get()).docs.map(doc => doc.data()).forEach((followData) => {
        const follow = followData as FeedItemFollow;

        const ref = db.collection(COLLECTIONS.Users).doc(follow.userId).collection(SUBCOLLECTIONS.Inbox).doc(v4());

        batch.set(ref, {
            type: 'FeedItemFollow',
            itemId: follow.id,
            updatedAt: follow.updatedAt,
        })

    })

    await batch.commit()
}

(async () => {
    await migration()
})()