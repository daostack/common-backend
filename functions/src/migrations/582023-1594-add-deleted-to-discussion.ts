import { db } from '../settings'
import { COLLECTIONS, SUBCOLLECTIONS } from '../shared/enums/COLLECTIONS'
import { Common } from '../shared/interfaces/commons/Common'
import { CommonFeedObject } from '../shared/interfaces/commons/CommonFeedObject'
import { Discussion } from '../shared/interfaces/discussions/Discussion'

const migration = async () => {
    const addDeletedField = async () => {
        const batches: FirebaseFirestore.WriteBatch[] = []

        const commons = (await db.collection(COLLECTIONS.Commons).get()).docs.map((doc) => doc.data() as Common)

        await Promise.all(
            commons.map(async (common) => {
                const batch = db.batch()

                const feedItems = (
                    await db.collection(COLLECTIONS.Commons).doc(common.id).collection(SUBCOLLECTIONS.CommonFeed).get()
                ).docs.map((doc) => doc.data() as CommonFeedObject)

                for (const feedItem of feedItems) {
                    if (feedItem.isDeleted === undefined) {
                        batch.update(
                            db
                                .collection(COLLECTIONS.Commons)
                                .doc(common.id)
                                .collection(SUBCOLLECTIONS.CommonFeed)
                                .doc(feedItem.id),
                            { isDeleted: false }
                        )
                    }
                }
                batches.push(batch)
            })
        )

        const discussions = (await db.collection(COLLECTIONS.Discussion).get()).docs.map(
            (doc) => doc.data() as Discussion
        )

        const batch = db.batch()
        for (const discussion of discussions) {
            if (discussion.isDeleted === undefined) {
                batch.update(db.collection(COLLECTIONS.Discussion).doc(discussion.id), { isDeleted: false })
            }
        }
        batches.push(batch)

        return batches
    }

    return await Promise.all([...(await addDeletedField())].map((batch) => batch.commit()))
}

;(async () => await migration())()
