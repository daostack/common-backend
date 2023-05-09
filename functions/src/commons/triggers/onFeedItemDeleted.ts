import * as functions from 'firebase-functions'
import { isNil } from 'lodash'
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS'
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS'
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES'
import { IEvent } from '../../shared/interfaces/events/IEvent'
import { commonFeedDb } from '../db/commonFeed'
import { commonsDb } from '../db/common'

export const onFeedItemDeleted = functions
    .runWith({ ...RUNTIME_OPTIONS })
    .firestore.document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const { type, objectIds = [] } = eventSnap.data() as IEvent

        if (type !== EVENT_TYPES.COMMON_FEED_ITEM_DELETED) return

        const [commonId, feedItemId] = objectIds
        if (isNil(commonId) || isNil(feedItemId)) return

        const common = await commonsDb.get(commonId, true)
        const pinnedFeedItems = common.pinnedFeedItems || []
        const feedItemWasPinned = pinnedFeedItems.some((pinned) => pinned.feedObjectId === feedItemId)
        if (feedItemWasPinned) {
            await commonsDb.update(
                {
                    pinnedFeedItems: pinnedFeedItems.filter((pinned) => pinned.feedObjectId !== feedItemId),
                },
                commonId
            )
        }
    })
