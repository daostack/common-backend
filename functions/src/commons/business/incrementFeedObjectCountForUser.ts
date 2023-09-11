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
import { db } from "../../settings";
import { DbOperationType } from "../../util";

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
      await Promise.all([
        increaseFeedObjectAndInboxCounts({
          commonFeedObject,
          discussion,
          discussionMessage,
          member,
        }),
        updateMemberStreamCountsOnNewMessage({
          userId: member.userId,
          commonId: discussion.commonId,
          discussionMessage,
          commonFeedObject,
        }),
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
  args: IncreaseFeedObjectAndInboxCountsArgs
) {
  const { commonFeedObject, discussion, discussionMessage, member } = args;
  const feedItemFollow = await feedItemFollowsDb.get(
    commonFeedObject.id,
    member.userId,
    false
  );

  const isMessageOwner =
    discussionMessage.ownerType === DiscussionMessageOwnerType.User &&
    member.userId === discussionMessage.ownerId;

  const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
    commonFeedObject.id,
    member.userId,
    discussion.commonId,
    false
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
        }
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
        true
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

    if (
      currentLastSeenObject &&
      dayjs(nextLastSeenObject.createdAt.toDate()).isAfter(
        currentLastSeenObject.createdAt.toDate()
      )
    ) {
      await commonFeedObjectUserUniqueDb.update(
        discussion.commonId,
        feedObjectUserUnique.id,
        {
          count: feedObjectUserUnique.count + 1,
        }
      );

      await userDb.update(member.userId, {
        inboxCounter: await getInboxCounter(member.userId),
      });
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
  args: IncreaseMemberStreamCountsArgs
) {
  const { userId, commonId, commonFeedObject, discussionMessage } = args;

  const isMessageOwner =
    discussionMessage.ownerType === DiscussionMessageOwnerType.User &&
    userId === discussionMessage.ownerId;

  await db.runTransaction(async (transaction) => {
    const dbConfig = {
      transaction,
      type: DbOperationType.Transaction,
    } as const;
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
  });
}
