import { inboxItemDb } from "../../../users/db/inbox";
import { isCommonMember } from "../../../commons/business";
import { commonFeedDb } from "../../../commons/db/commonFeed";
import { DiscussionMessage } from "../../../shared/interfaces";
import { feedItemFollowsDb } from "../../../users/db/feedItemFollows";
import { discussionDb } from "../../db";
import { getInboxCounter } from "../../../users/business/getInboxCounter";
import { userDb } from "../../../users/db";
import { DbOperationType, runManagerTransaction } from "../../../util";

export const setFollowForMentionedUsers = async (
  discussionMessage: DiscussionMessage
) => {
  const { mentions = [] } = discussionMessage;

  const discussion = await discussionDb.getDiscussion(
    discussionMessage.discussionId,
    true
  );

  const feedObject = await commonFeedDb.get(
    {
      id: discussion?.proposalId || discussion.id,
      commonId: discussionMessage.commonId,
    },
    true
  );

  await Promise.all(
    mentions.map(async (userId) => {
      try {
        await isCommonMember(discussionMessage.commonId, userId, true);
        await runManagerTransaction(async (manager) => {
          const dbConfig = {
            manager,
            type: DbOperationType.TransactionManager,
          } as const;
          const follow = await feedItemFollowsDb.add(
            {
              type: feedObject.data.type,
              feedItemId: feedObject.id,
              emailSubscribed: true,
              pushSubscribed: true,
              commonId: discussionMessage.commonId,
            },
            userId,
            dbConfig
          );

          await inboxItemDb.add(
            {
              type: "FeedItemFollow",
              itemId: follow.id,
              userId,
              updatedAt: feedObject.updatedAt,
            },
            dbConfig
          );
        });

        await userDb.update(userId, {
          inboxCounter: await getInboxCounter(userId),
        });
      } catch (err) {
        logger.error("user mentioned is not a common member", err);
      }
    })
  );
};
