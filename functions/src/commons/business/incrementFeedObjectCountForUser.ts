import dayjs from "dayjs"
import { Timestamp } from "firebase-admin/firestore"
import { discussionDb, discussionMessageDb } from "../../discussion/db"
import { LastSeenEntity } from "../../shared/interfaces/commons/CommonFeedObjectUserUnique"
import { commonFeedDb } from "../db/commonFeed"
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique"
import { CommonMembersSubcollectionDb } from "../db/commonMembers"


export const incrementFeedObjectCountForUsers = async (discussionMessageId: string) => {
    const discussionMessage = await discussionMessageDb.getDiscussionMessage(discussionMessageId, true)
    const discussion = await discussionDb.getDiscussion(discussionMessage.discussionId, true)

    const commonFeedObject = await commonFeedDb.get(discussion?.proposalId || discussion.id, discussion.commonId, true);

    const commonMembers = await CommonMembersSubcollectionDb.getMany({ commonId: discussion.commonId });

    await Promise.all(commonMembers.map(async member => {
        if (!member.userId || member.userId === discussionMessage.ownerId) return

        const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(commonFeedObject.id, member.userId, discussion.commonId, false);

        if (!feedObjectUserUnique) {
            return await commonFeedObjectUserUniqueDb.add({
                createdAt: Timestamp.now(),
                lastSeen: {
                    id: discussionMessage.id,
                    type: LastSeenEntity.DiscussionMessage
                },
                feedObjectId: commonFeedObject.id,
                userId: member.userId,
                count: 1
            }, discussion.commonId)
        }

        if (feedObjectUserUnique.lastSeen.id !== discussionMessage.id) {
            const currentLastSeenObject = await discussionMessageDb.getDiscussionMessage(feedObjectUserUnique.lastSeen.id, false)
            const nextLastSeenObject = discussionMessage
            
            if (currentLastSeenObject) {
                if (dayjs(nextLastSeenObject.createdAt.toDate()).isAfter(currentLastSeenObject.createdAt.toDate())) {
                    return await commonFeedObjectUserUniqueDb.update({
                        lastSeen: {
                            id: discussionMessage.id,
                            type: LastSeenEntity.DiscussionMessage
                        },
                        count: feedObjectUserUnique.count + 1
                    }, commonFeedObject.id, member.userId, discussion.commonId)
                }
            }
        }

    }))
} 