import { db } from '../settings'
import { COLLECTIONS, SUBCOLLECTIONS } from '../shared/enums/COLLECTIONS'
import { CommonFeedObject } from '../shared/interfaces/commons/CommonFeedObject'
import { FeedItemFollow } from '../shared/interfaces/user/FeedItemFollow'

const migration = async () => {
    const fixFollowsLastActivity = async () => {
        const batches: FirebaseFirestore.WriteBatch[] = []

        const users = (await db.collection(COLLECTIONS.Users).get()).docs

        await Promise.all(
            users.map(async (user) => {
                const batch = db.batch()
                const follows = (
                    await db.collection(COLLECTIONS.Users).doc(user.id).collection(SUBCOLLECTIONS.FeedItemFollows).get()
                ).docs.map((doc) => doc.data() as FeedItemFollow)
                await Promise.all(
                    follows.map(async (follow) => {
                        const feedItem = (
                            await db
                                .collection(COLLECTIONS.Commons)
                                .doc(follow.commonId)
                                .collection(SUBCOLLECTIONS.CommonFeed)
                                .doc(follow.feedItemId)
                                .get()
                        )?.data() as CommonFeedObject | undefined
                        if (feedItem && !feedItem.updatedAt.isEqual(follow.lastActivity)) {
                            console.log('Updating', feedItem.id)
                            batch.update(
                                db
                                    .collection(COLLECTIONS.Users)
                                    .doc(user.id)
                                    .collection(SUBCOLLECTIONS.FeedItemFollows)
                                    .doc(follow.id),
                                {
                                    lastActivity: feedItem.updatedAt,
                                }
                            )
                        }
                    })
                )
                batches.push(batch)
            })
        )

        return batches
    }

    return await Promise.all([...(await fixFollowsLastActivity())].map((batch) => batch.commit()))
}

;(async () => await migration())()
