import dayjs from "dayjs";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { commonFeedDb } from "../db/commonFeed";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { DiscussionMessage } from "../../shared/interfaces";
import { incrementMemberStreamCounts } from "./incrementMemberStreamCounts";
import { db } from "../../settings";

export const decrementStreamCountForUsersOnMessageDeleted = async (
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

  const { commonId } = discussion;

  const commonMembers = await CommonMembersSubcollectionDb.getMany({
    commonId,
  });

  await Promise.all(
    commonMembers.map(async (member) => {
      const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
        commonFeedObject.id,
        member.userId,
        commonId,
        false
      );

      const lastSeenId = feedObjectUserUnique?.lastSeen?.id;
      if (!lastSeenId) {
        return;
      }

      const currentLastSeenObject =
        await discussionMessageDb.getDiscussionMessage(lastSeenId, false);

      if (currentLastSeenObject) {
        if (
          dayjs(deletedDiscussionMessage.createdAt.toDate()).isAfter(
            currentLastSeenObject.createdAt.toDate()
          )
        ) {
          await db.runTransaction(async (transaction) => {
            const memberInTransaction =
              await CommonMembersSubcollectionDb.transactional.get(
                {
                  commonId,
                  userId: member.userId,
                  transaction,
                },
                true
              );
            const streamUnreadCount =
              (memberInTransaction.unreadCountByStream || {})[
                commonFeedObject.id
              ] || 0;
            const streamIncrement = streamUnreadCount === 1 ? -1 : 0;
            const messageUnreadCountIncrement = -1;
            await incrementMemberStreamCounts(
              {
                commonId,
                member: memberInTransaction,
                streamIncrement,
                messageUnreadCountIncrement,
                commonFeedObjectId: commonFeedObject.id,
              },
              transaction
            );
          });
        }
      }
    })
  );
};
