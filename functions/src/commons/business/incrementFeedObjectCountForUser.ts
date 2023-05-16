import dayjs from "dayjs"
import { FieldValue, Timestamp } from "firebase-admin/firestore"
import { isNil } from "lodash"
import { discussionDb, discussionMessageDb } from "../../discussion/db"
import { userDb } from "../../users/db"
import { feedItemFollowsDb } from "../../users/db/feedItemFollows"
import { commonFeedDb } from "../db/commonFeed"
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique"
import { CommonMembersSubcollectionDb } from "../db/commonMembers"
import { inboxItemDb } from "src/users/db/inbox"


export const incrementFeedObjectCountForUsers = async (discussionMessageId: string) => {
    const discussionMessage = await discussionMessageDb.getDiscussionMessage(discussionMessageId, true)
    const discussion = await discussionDb.getDiscussion(discussionMessage.discussionId, true)

    const commonFeedObject = await commonFeedDb.get(discussion?.proposalId || discussion.id, discussion.commonId, true);

    const commonMembers = await CommonMembersSubcollectionDb.getMany({ commonId: discussion.commonId });

    await Promise.all(commonMembers.map(async member => {
        const feedItemFollow = await feedItemFollowsDb.get(commonFeedObject.id, member.userId, false)
        if (feedItemFollow) {
            const follow = await feedItemFollowsDb.update({
                lastActivity: commonFeedObject.updatedAt
            }, commonFeedObject.id, member.userId)

            if (follow?.id) {
                await inboxItemDb.update({
                    itemId: follow.id, userId: member.userId, updatedAt: commonFeedObject.updatedAt
                })
            }
        }

        if (member.userId === discussionMessage.ownerId) {
            await commonFeedObjectUserUniqueDb.update({
                count: 0,
                lastSeen: FieldValue.delete() as unknown as undefined
            }, commonFeedObject.id, member.userId, discussion.commonId)


            if (feedItemFollow) {
                const follow = await feedItemFollowsDb.update({
                    count: 0,
                    lastSeen: Timestamp.now()
                }, commonFeedObject.id, member.userId)


                if (follow?.id) {
                    await inboxItemDb.update({
                        itemId: follow.id, userId: member.userId, updatedAt: commonFeedObject.updatedAt
                    })
                }

                const { inboxCounter } = await userDb.get(member.userId, true)

                const newInboxCount = !isNil(inboxCounter) && inboxCounter > 0 ? inboxCounter - 1 : 0

                await userDb.update(member.userId, { inboxCounter: newInboxCount })
            }

            return;
        }

        const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(commonFeedObject.id, member.userId, discussion.commonId, false);

        if (!feedObjectUserUnique) {
            return await commonFeedObjectUserUniqueDb.add({
                createdAt: Timestamp.now(),
                feedObjectId: commonFeedObject.id,
                userId: member.userId,
                count: 1
            }, discussion.commonId)
        }

        if (feedObjectUserUnique?.lastSeen?.id && feedObjectUserUnique?.lastSeen?.id !== discussionMessage.id) {
            const currentLastSeenObject = await discussionMessageDb.getDiscussionMessage(feedObjectUserUnique?.lastSeen?.id, false)
            const nextLastSeenObject = discussionMessage

            if (currentLastSeenObject) {
                if (dayjs(nextLastSeenObject.createdAt.toDate()).isAfter(currentLastSeenObject.createdAt.toDate())) {
                    await commonFeedObjectUserUniqueDb.update({
                        count: feedObjectUserUnique.count + 1
                    }, commonFeedObject.id, member.userId, discussion.commonId)

                    if (feedItemFollow) {
                        const follow = await feedItemFollowsDb.update({
                            count: feedItemFollow.count + 1,
                        }, commonFeedObject.id, member.userId)


                        if (follow?.id) {
                            await inboxItemDb.update({
                                itemId: follow.id, userId: member.userId, updatedAt: commonFeedObject.updatedAt
                            })
                        }

                        const { inboxCounter } = await userDb.get(member.userId, true)

                        const newInboxCount = !isNil(inboxCounter) ? inboxCounter + 1 : 1

                        await userDb.update(member.userId, { inboxCounter: newInboxCount })
                    }

                    return;
                }
            }
        }
    }))
} 
