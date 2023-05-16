import * as functions from 'firebase-functions'
import { isNil } from 'lodash'
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS'
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS'
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES'
import { IEvent } from '../../shared/interfaces/events/IEvent'
import { commonsDb } from '../db/common'
import { CommonMembersSubcollectionDb } from '../db/commonMembers'
import { commonFeedObjectUserUniqueDb } from '../db/CommonFeedObjectUserUnique'
import { discussionMessageCollection } from '../../discussion/db/discussionMessage'
import { feedItemFollowsDb } from '../../users/db/feedItemFollows'
import { userDb } from '../../users/db'

export const onFeedItemDeleted = functions
    .runWith({ ...RUNTIME_OPTIONS })
    .firestore.document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const { type, objectIds = [] } = eventSnap.data() as IEvent

        if (type !== EVENT_TYPES.COMMON_FEED_ITEM_DELETED) return

        const [commonId, feedItemId, discussionId] = objectIds
        if (isNil(commonId) || isNil(feedItemId)) return

        await Promise.all([
            removePinnedFeedItem(commonId, feedItemId),
            updateInboxCount(commonId, discussionId, feedItemId),
        ])
    })

async function removePinnedFeedItem(commonId: string, feedItemId: string) {
    const common = await commonsDb.get(commonId, false)
    const pinnedFeedItems = common?.pinnedFeedItems || []
    const feedItemWasPinned = pinnedFeedItems.some((pinned) => pinned.feedObjectId === feedItemId)
    if (feedItemWasPinned) {
        await commonsDb.update(
            {
                pinnedFeedItems: pinnedFeedItems.filter((pinned) => pinned.feedObjectId !== feedItemId),
            },
            commonId
        )
    }
}

async function updateInboxCount(commonId: string, discussionId: string, feedItemId: string) {
    const commonMembers = await CommonMembersSubcollectionDb.getMany({ commonId })
    const lastMessage = (
        await discussionMessageCollection
            .where('discussionId', '==', discussionId)
            .orderBy('createdAt', 'desc')
            .limit(1)
            .get()
    ).docs[0]?.data?.()

    if (!lastMessage) return

    await Promise.all(
        commonMembers.map(async (member) => {
            const [feedObjectUserUnique, feedItemFollow] = await Promise.all([
                commonFeedObjectUserUniqueDb.get(feedItemId, member.userId, commonId, false),
                feedItemFollowsDb.get(feedItemId, member.userId, false),
            ])

            if (
                feedObjectUserUnique?.lastSeen?.id &&
                feedObjectUserUnique.lastSeen.id !== lastMessage.id &&
                feedItemFollow
            ) {
                const { inboxCounter } = await userDb.get(member.userId, true)

                const newInboxCount = !isNil(inboxCounter) ? inboxCounter - 1 : 0

                await userDb.update(member.userId, { inboxCounter: newInboxCount })
            }
        })
    )
}
