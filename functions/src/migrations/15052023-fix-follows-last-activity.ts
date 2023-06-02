import { db } from '../settings'
import { COLLECTIONS, SUBCOLLECTIONS } from '../shared/enums'
import { CommonFeedObject, FeedItemFollow, InboxItem } from '../shared/interfaces'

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
                const userInboxItems = (
                    await db.collection(COLLECTIONS.Users).doc(user.id).collection(SUBCOLLECTIONS.Inbox).get()
                ).docs.map((doc) => [doc.id, doc.data() as InboxItem] as const)
                await Promise.all(
                    userInboxItems.map(async ([inboxItemId, inboxItem]) => {
                        const isFollow = inboxItem.type === 'FeedItemFollow'
                        if (!isFollow) return
                        const followDoc = await db
                            .collection(COLLECTIONS.Users)
                            .doc(user.id)
                            .collection(SUBCOLLECTIONS.FeedItemFollows)
                            .doc(inboxItem.itemId)
                            .get()
                        if (!followDoc.exists) return
                        const follow = followDoc.data() as FeedItemFollow
                        const feedItem = (
                            await db
                                .collection(COLLECTIONS.Commons)
                                .doc(follow.commonId)
                                .collection(SUBCOLLECTIONS.CommonFeed)
                                .doc(follow.feedItemId)
                                .get()
                        )?.data() as CommonFeedObject | undefined
                        if (feedItem && !feedItem.updatedAt.isEqual(follow.lastActivity)) {
                            console.log('Updating follow', feedItem.id)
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
                        if (feedItem && !feedItem.updatedAt.isEqual(inboxItem.updatedAt)) {
                            console.log('Updating inbox', inboxItemId)
                            batch.update(
                                db
                                    .collection(COLLECTIONS.Users)
                                    .doc(user.id)
                                    .collection(SUBCOLLECTIONS.Inbox)
                                    .doc(inboxItemId),
                                {
                                    updatedAt: feedItem.updatedAt,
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
