import dayjs from "dayjs";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { commonFeedDb } from "../db/commonFeed";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { DiscussionMessage } from "../../shared/interfaces";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { userDb } from "../../users/db";

export const decrementFeedObjectCountForUsersOnDelete = async (
  deletedDiscussionMessage: DiscussionMessage
) => {
  const discussion = await discussionDb.getDiscussion(
    deletedDiscussionMessage.discussionId,
    true
  );

  const commonFeedObject = await commonFeedDb.get(
    {
      id: discussion?.proposalId || discussion.id,
      commonId: discussion.commonId,
    },
    true
  );

  const commonMembers = await CommonMembersSubcollectionDb.getMany({
    commonId: discussion.commonId,
  });

  await Promise.all(
    commonMembers.map(async (member) => {
      const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
        commonFeedObject.id,
        member.userId,
        discussion.commonId,
        false
      );

      if (!feedObjectUserUnique) return;

      let lastSeenAt = feedObjectUserUnique.lastSeenAt;
      const lastSeenId = feedObjectUserUnique.lastSeen?.id;
      if (lastSeenId) {
        const currentLastSeenObject =
          await discussionMessageDb.getDiscussionMessage(lastSeenId, false);
        if (currentLastSeenObject?.createdAt) {
          lastSeenAt = currentLastSeenObject?.createdAt;
        }
      }

      if (
        lastSeenAt &&
        dayjs(deletedDiscussionMessage.createdAt.toDate()).isAfter(
          lastSeenAt.toDate()
        )
      ) {
        await commonFeedObjectUserUniqueDb.update(
          discussion.commonId,
          feedObjectUserUnique.id,
          {
            count: Math.max(feedObjectUserUnique.count - 1, 0),
          }
        );
        await userDb.update(member.userId, {
          inboxCounter: await getInboxCounter(member.userId),
        });
      }
    })
  );
};
