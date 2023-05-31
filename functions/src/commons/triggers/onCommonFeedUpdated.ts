import * as functions from 'firebase-functions'
import { RUNTIME_OPTIONS } from '../../shared/configs'
import { COLLECTIONS, SUBCOLLECTIONS } from '../../shared/enums'
import { CommonMembersSubcollectionDb } from '../db/commonMembers'
import { feedItemFollowsDb } from '../../users/db/feedItemFollows'
import { CommonFeedObject } from '../../shared/interfaces'
import { inboxItemDb } from '../../users/db/inbox'
import { runTriggerMiddlewares } from '../../util'

export const onCommonFeedUpdated = functions
    .runWith({ ...RUNTIME_OPTIONS })
    .firestore.document(
        `/${COLLECTIONS.Commons}/{commonId}/${SUBCOLLECTIONS.CommonFeed}/{feedItemId}`
    )
    .onUpdate(async (update, context) =>
        runTriggerMiddlewares(async () => {
            await updateFollowsLastActivity(
                context.params.commonId,
                context.params.feedItemId,
                update
            );
        })
    );

async function updateFollowsLastActivity(
    commonId: string,
    feedItemId: string,
    update: functions.Change<functions.firestore.QueryDocumentSnapshot>
) {
    const prevFeedItem = update.before.data() as CommonFeedObject
    const currFeedItem = update.after.data() as CommonFeedObject
    if (currFeedItem.updatedAt === prevFeedItem.updatedAt) return

    const commonMembers = await CommonMembersSubcollectionDb.getMany({ commonId })

    await Promise.all(
        commonMembers.map(async (member) => {
            const feedItemFollow = await feedItemFollowsDb.get(feedItemId, member.userId, false)
            if (feedItemFollow && feedItemFollow.lastActivity < currFeedItem.updatedAt) {
                await feedItemFollowsDb.update(
                    {
                        lastActivity: currFeedItem.updatedAt,
                    },
                    feedItemId,
                    member.userId
                )

                if (feedItemFollow?.id) {
                    await inboxItemDb.update({
                        itemId: feedItemFollow.id, userId: member.userId, updatedAt: currFeedItem.updatedAt
                    })
                }
            }
        })
    )
}
