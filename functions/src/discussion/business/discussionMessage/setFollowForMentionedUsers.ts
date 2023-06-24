import { inboxItemDb } from "../../../users/db/inbox";
import { isCommonMember } from "../../../commons/business";
import { commonFeedDb } from "../../../commons/db/commonFeed";
import { DiscussionMessage } from "../../../shared/interfaces";
import { feedItemFollowsDb } from "../../../users/db/feedItemFollows";
import { discussionDb } from "../../db";
import { getInboxCounter } from "../../../users/business/getInboxCounter";
import { userDb } from "../../../users/db";

export const setFollowForMentionedUsers = async (
  discussionMessage: DiscussionMessage
) => {
  const { mentions = [] } = discussionMessage;

  const discussion = await discussionDb.getDiscussion(
    discussionMessage.discussionId,
    true
  );

  const feedObject = await commonFeedDb.get(
    discussion?.proposalId || discussion.id,
    discussionMessage.commonId,
    true
  );

  await Promise.all(
    mentions.map(async (userId) => {
      try {
        await isCommonMember(discussionMessage.commonId, userId, true);

        const follow = await feedItemFollowsDb.add(
          {
            type: feedObject.data.type,
            feedItemId: feedObject.id,
            emailSubscribed: true,
            pushSubscribed: true,
            commonId: discussionMessage.commonId,
          },
          userId
        );

        if (follow) {
          await inboxItemDb.add({
            type: "FeedItemFollow",
            itemId: follow.id,
            userId,
            updatedAt: feedObject.updatedAt,
          });

          await userDb.update(userId, {
            inboxCounter: await getInboxCounter(userId),
          });
        }
      } catch (err) {
        logger.error("user mentioned is not a common member", err);
      }
    })
  );
};
