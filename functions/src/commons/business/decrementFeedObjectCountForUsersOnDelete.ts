import dayjs from "dayjs";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { commonFeedDb } from "../db/commonFeed";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { inboxItemDb } from "../../users/db/inbox";
import { DiscussionMessage } from "../../shared/interfaces";

export const decrementFeedObjectCountForUsersOnDelete = async (
  deletedDiscussionMessage: DiscussionMessage
) => {
  const discussion = await discussionDb.getDiscussion(
    deletedDiscussionMessage.discussionId,
    true
  );

  const commonFeedObject = await commonFeedDb.get(
    discussion?.proposalId || discussion.id,
    discussion.commonId,
    true
  );

  const commonMembers = await CommonMembersSubcollectionDb.getMany({
    commonId: discussion.commonId,
  });

  await Promise.all(
    commonMembers.map(async (member) => {
      const feedItemFollow = await feedItemFollowsDb.get(
        commonFeedObject.id,
        member.userId,
        false
      );

      const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
        commonFeedObject.id,
        member.userId,
        discussion.commonId,
        false
      );

      const lastSeenId = feedObjectUserUnique?.lastSeen?.id;
      if (lastSeenId) {
        const currentLastSeenObject =
          await discussionMessageDb.getDiscussionMessage(lastSeenId, false);

        if (currentLastSeenObject) {
          if (
            dayjs(deletedDiscussionMessage.createdAt.toDate()).isAfter(
              currentLastSeenObject.createdAt.toDate()
            )
          ) {
            await commonFeedObjectUserUniqueDb.update(
              {
                count: Math.max(feedObjectUserUnique.count - 1, 0),
              },
              commonFeedObject.id,
              member.userId,
              discussion.commonId
            );

            if (feedItemFollow) {
              const follow = await feedItemFollowsDb.update(
                {
                  count: Math.max(feedItemFollow.count - 1, 0),
                },
                commonFeedObject.id,
                member.userId
              );

              if (follow?.id) {
                await inboxItemDb.update({
                  itemId: follow.id,
                  userId: member.userId,
                  updatedAt: commonFeedObject.updatedAt,
                });
              }
            }

            return;
          }
        }
      }
    })
  );
};
