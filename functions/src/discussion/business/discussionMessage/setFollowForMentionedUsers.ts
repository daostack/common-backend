import { isNil } from "lodash";
import { isCommonMember } from "../../../commons/business";
import { commonFeedDb } from "../../../commons/db/commonFeed";
import { DiscussionMessage } from "../../../shared/interfaces/discussions/DiscussionMessage";
import { feedItemFollowsDb } from "../../../users/db/feedItemFollows";
import { discussionDb } from "../../db";

export const setFollowForMentionedUsers = async (discussionMessage: DiscussionMessage) => {
    const { mentions = [] } = discussionMessage;

    const discussion = await discussionDb.getDiscussion(discussionMessage.discussionId, true);

    const feedObject = await commonFeedDb.get(discussion?.proposalId || discussion.id, discussionMessage.commonId, true);

    await Promise.all(mentions.map(async (userId) => {
        try {
            await isCommonMember(userId, discussionMessage.commonId, true);

            const userFeedFollow = await feedItemFollowsDb.get(feedObject.id, userId, false);

            if (isNil(userFeedFollow)) {
                await feedItemFollowsDb.add({
                    type: feedObject.data.type,
                    feedItemId: feedObject.id,
                    emailSubscribed: true,
                    pushSubscribed: true,
                    commonId: discussionMessage.commonId,
                }, userId)
            } else {
                // increment counts for follow and inboxCount
            }

        } catch (err) {
            logger.error("user mentioned is not a common member", err);
        }
    }))
}
