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
  CommonFeedObject,
  CommonMember,
  Discussion,
  DiscussionMessage,
  DiscussionMessageOwnerType,
  LastSeenEntity,
} from "../../shared/interfaces";
import { incrementMemberStreamCounts } from "./incrementMemberStreamCounts";
import { TransactionManagerOperationConfig } from "../../util";

export const incrementFeedObjectCountForUsers = async (
  discussionMessageId: string,
  dbConfig: TransactionManagerOperationConfig
) => {
  const discussionMessage = await discussionMessageDb.getDiscussionMessage(
    discussionMessageId,
    true,
    dbConfig
  );
  const discussion = await discussionDb.getDiscussion(
    discussionMessage.discussionId,
    true,
    dbConfig
  );

  const commonFeedObject = await commonFeedDb.get(
    {
      id: discussion?.proposalId || discussion.id,
      commonId: discussion.commonId,
    },
    true,
    dbConfig
  );

  const commonMembers = await CommonMembersSubcollectionDb.getMany(
    {
      commonId: discussion.commonId,
    },
    true,
    dbConfig
  );

  await Promise.all(
    commonMembers.map(async (member) => {
      await Promise.all([
        increaseFeedObjectAndInboxCounts(
          {
            commonFeedObject,
            discussion,
            discussionMessage,
            member,
          },
          dbConfig
        ),
        updateMemberStreamCountsOnNewMessage(
          {
            userId: member.userId,
            commonId: discussion.commonId,
            discussionMessage,
            commonFeedObject,
          },
          dbConfig
        ),
      ]);
    })
  );
};

type IncreaseFeedObjectAndInboxCountsArgs = {
  commonFeedObject: CommonFeedObject;
  discussion: Discussion;
  discussionMessage: DiscussionMessage;
  member: CommonMember;
};
async function increaseFeedObjectAndInboxCounts(
  args: IncreaseFeedObjectAndInboxCountsArgs,
  dbConfig: TransactionManagerOperationConfig
) {
  const { commonFeedObject, discussion, discussionMessage, member } = args;
  const feedItemFollow = await feedItemFollowsDb.get(
    commonFeedObject.id,
    member.userId,
    false,
    dbConfig
  );

  const isMessageOwner =
    discussionMessage.ownerType === DiscussionMessageOwnerType.User &&
    member.userId === discussionMessage.ownerId;

  const isUserMentioned = discussionMessage.mentions?.includes(member.userId);

  const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
    commonFeedObject.id,
    member.userId,
    discussion.commonId,
    false,
    dbConfig
  );

  if (isMessageOwner) {
    if (feedObjectUserUnique) {
      await commonFeedObjectUserUniqueDb.update(
        discussion.commonId,
        feedObjectUserUnique.id,
        {
          count: 0,
          lastSeen: {
            id: discussionMessage.id,
            type: LastSeenEntity.DiscussionMessage,
          },
          seenOnce: true,
          seen: true,
          hasUnseenMention: false,
        },
        true,
        dbConfig
      );
    }

    if (feedItemFollow) {
      await feedItemFollowsDb.update(
        {
          count: 0,
          lastSeen: Timestamp.now(),
        },
        commonFeedObject.id,
        member.userId,
        true,
        dbConfig
      );
    }

    await userDb.update(member.userId, {
      inboxCounter: await getInboxCounter(member.userId),
    });

    return;
  }

  if (!feedObjectUserUnique) {
    await commonFeedObjectUserUniqueDb.add(
      {
        createdAt: Timestamp.now(),
        feedObjectId: commonFeedObject.id,
        userId: member.userId,
        count: 0,
        seen: false,
        seenOnce: false,
        hasUnseenMention: isUserMentioned,
      },
      discussion.commonId,
      dbConfig
    );

    await userDb.update(
      member.userId,
      {
        inboxCounter: await getInboxCounter(member.userId),
      },
      dbConfig
    );

    return;
  }

  const lastSeenId = feedObjectUserUnique?.lastSeen?.id;
  if (lastSeenId && lastSeenId !== discussionMessage.id) {
    let lastSeenAt = feedObjectUserUnique?.lastSeenAt;
    if (lastSeenId) {
      const currentLastSeenObject =
        await discussionMessageDb.getDiscussionMessage(lastSeenId, false);
      if (currentLastSeenObject?.createdAt) {
        lastSeenAt = currentLastSeenObject?.createdAt;
      }
    }

    const nextLastSeenObject = discussionMessage;

    if (
      lastSeenAt &&
      dayjs(nextLastSeenObject.createdAt.toDate()).isAfter(lastSeenAt.toDate())
    ) {
      await commonFeedObjectUserUniqueDb.update(
        discussion.commonId,
        feedObjectUserUnique.id,
        {
          count: feedObjectUserUnique.count + 1,
          hasUnseenMention:
            feedObjectUserUnique.hasUnseenMention || isUserMentioned,
        },
        true,
        dbConfig
      );

      await userDb.update(
        member.userId,
        {
          inboxCounter: await getInboxCounter(member.userId),
        },
        dbConfig
      );
    }
  }
}

type IncreaseMemberStreamCountsArgs = {
  commonId: string;
  discussionMessage: DiscussionMessage;
  commonFeedObject: CommonFeedObject;
  userId: string;
};
async function updateMemberStreamCountsOnNewMessage(
  args: IncreaseMemberStreamCountsArgs,
  dbConfig: TransactionManagerOperationConfig
) {
  const { userId, commonId, commonFeedObject, discussionMessage } = args;

  const isMessageOwner =
    discussionMessage.ownerType === DiscussionMessageOwnerType.User &&
    userId === discussionMessage.ownerId;

  const member = await CommonMembersSubcollectionDb.get(
    {
      commonId,
      userId,
    },
    true,
    dbConfig
  );
  const streamUnreadCount =
    (member.unreadCountByStream || {})[commonFeedObject.id] || 0;
  let streamIncrement = 0;
  if (isMessageOwner) {
    streamIncrement = streamUnreadCount > 0 ? -1 : 0;
  } else {
    streamIncrement = streamUnreadCount > 0 ? 0 : 1;
  }

  let messageUnreadCountIncrement = 1;
  if (isMessageOwner) {
    messageUnreadCountIncrement =
      streamUnreadCount > 0 ? -1 * streamUnreadCount : 0;
  }

  await incrementMemberStreamCounts(
    {
      commonId,
      member,
      streamUnreadIncrement: streamIncrement,
      messageUnreadCountIncrement,
      commonFeedObjectId: commonFeedObject.id,
    },
    dbConfig
  );
}
