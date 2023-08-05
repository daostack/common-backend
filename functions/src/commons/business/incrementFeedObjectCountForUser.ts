import dayjs from "dayjs";
import { Timestamp } from "firebase-admin/firestore";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { commonFeedDb } from "../db/commonFeed";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { userDb } from "../../users/db";
import {
  DiscussionMessageOwnerType,
  LastSeenEntity,
} from "../../shared/interfaces";

export const incrementFeedObjectCountForUsers = async (
  discussionMessageId: string
) => {
  const discussionMessage = await discussionMessageDb.getDiscussionMessage(
    discussionMessageId,
    true
  );
  const discussion = await discussionDb.getDiscussion(
    discussionMessage.discussionId,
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
      const feedItemFollow = await feedItemFollowsDb.get(
        commonFeedObject.id,
        member.userId,
        false
      );

      if (
        discussionMessage.ownerType === DiscussionMessageOwnerType.User &&
        member.userId === discussionMessage.ownerId
      ) {
        await commonFeedObjectUserUniqueDb.update(
          {
            count: 0,
            lastSeen: {
              id: discussionMessageId,
              type: LastSeenEntity.DiscussionMessage,
            },
            seenOnce: true,
          },
          commonFeedObject.id,
          member.userId,
          discussion.commonId
        );

        if (feedItemFollow) {
          await feedItemFollowsDb.update(
            {
              count: 0,
              lastSeen: Timestamp.now(),
            },
            commonFeedObject.id,
            member.userId
          );
        }

        await userDb.update(member.userId, {
          inboxCounter: await getInboxCounter(member.userId),
        });

        return;
      }

      const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
        commonFeedObject.id,
        member.userId,
        discussion.commonId,
        false
      );

      if (!feedObjectUserUnique) {
        await commonFeedObjectUserUniqueDb.add(
          {
            createdAt: Timestamp.now(),
            feedObjectId: commonFeedObject.id,
            userId: member.userId,
            count: 0,
          },
          discussion.commonId
        );

        await userDb.update(member.userId, {
          inboxCounter: await getInboxCounter(member.userId),
        });

        return;
      }

      if (
        feedObjectUserUnique?.lastSeen?.id &&
        feedObjectUserUnique?.lastSeen?.id !== discussionMessage.id
      ) {
        const currentLastSeenObject =
          await discussionMessageDb.getDiscussionMessage(
            feedObjectUserUnique?.lastSeen?.id,
            false
          );
        const nextLastSeenObject = discussionMessage;

        if (currentLastSeenObject) {
          if (
            dayjs(nextLastSeenObject.createdAt.toDate()).isAfter(
              currentLastSeenObject.createdAt.toDate()
            )
          ) {
            await commonFeedObjectUserUniqueDb.update(
              {
                count: feedObjectUserUnique.count + 1,
              },
              commonFeedObject.id,
              member.userId,
              discussion.commonId
            );

            await userDb.update(member.userId, {
              inboxCounter: await getInboxCounter(member.userId),
            });
            return;
          }
        }
      }
    })
  );
};
