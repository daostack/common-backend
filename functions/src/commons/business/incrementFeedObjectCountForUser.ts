import retry from "async-retry";
import dayjs from "dayjs";
import { Timestamp } from "firebase-admin/firestore";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { userDb } from "../../users/db";
import {
  CommonFeedObject,
  CommonFeedObjectUserUnique,
  CommonMember,
  DiscussionMessage,
  DiscussionMessageOwnerType,
  LastSeenEntity,
} from "../../shared/interfaces";
import { incrementMemberStreamCounts } from "./incrementMemberStreamCounts";
import {
  AlreadyExistsError,
  DbOperationConfig,
  DbOperationType,
  TransactionManagerOperationConfig,
} from "../../util";
import { getDiscussionFeedItems } from "./getFeedItems";
import { isFeedObjectVisibleToMember } from "./isFeedObjectVisibleToMember";
import { v4 } from "uuid";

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

  const nonAtomicDbConfig: DbOperationConfig = {
    type: DbOperationType.NonAtomic,
  };

  const commonFeedObjects = await getDiscussionFeedItems(
    discussion,
    nonAtomicDbConfig
  );

  const usersToUpdateInbox = new Set<string>();

  await Promise.all(
    commonFeedObjects.map(async ([commonFeedObject, commonId]) => {
      const commonMembers = await CommonMembersSubcollectionDb.getMany(
        {
          commonId,
        },
        false,
        nonAtomicDbConfig
      );
      await Promise.all(
        commonMembers.map(async (member) => {
          await Promise.all([
            increaseFeedObjectCounts(
              {
                commonId,
                commonFeedObject,
                discussionMessage,
                member,
              },
              dbConfig
            ).then((userId) => {
              if (userId) usersToUpdateInbox.add(userId);
            }),
            updateMemberStreamCountsOnNewMessage(
              {
                userId: member.userId,
                commonId,
                discussionMessage,
                commonFeedObject,
              },
              dbConfig
            ),
          ]);
        })
      );
    })
  );

  await Promise.all(
    [...usersToUpdateInbox].map(async (userId) => {
      await userDb.update(
        userId,
        {
          inboxCounter: await getInboxCounter(userId),
        },
        dbConfig
      );
    })
  );
};

type IncreaseFeedObjectAndInboxCountsArgs = {
  commonFeedObject: CommonFeedObject;
  commonId: string;
  discussionMessage: DiscussionMessage;
  member: CommonMember;
};
export async function increaseFeedObjectCounts(
  args: IncreaseFeedObjectAndInboxCountsArgs,
  dbConfig: TransactionManagerOperationConfig
) {
  const { commonFeedObject, discussionMessage, member, commonId } = args;
  const feedItemFollow = await feedItemFollowsDb.get(
    commonFeedObject.id,
    member.userId,
    false,
    dbConfig
  );

  const isMessageOwner =
    discussionMessage.ownerType === DiscussionMessageOwnerType.User &&
    member.userId === discussionMessage.ownerId;

  const isUserMentioned =
    discussionMessage.mentions?.includes(member.userId) &&
    discussionMessage.ownerType === DiscussionMessageOwnerType.User;

  let feedObjectUserUnique: CommonFeedObjectUserUnique | undefined;
  await retry(
    async (bail) => {
      try {
        feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
          commonFeedObject.id,
          member.userId,
          commonId,
          false,
          dbConfig
        );

        if (!feedObjectUserUnique) {
          const newCommonFeedObjectUserUnique = {
            createdAt: Timestamp.now(),
            feedObjectId: commonFeedObject.id,
            userId: member.userId,
            count: 0,
            seen: false,
            seenOnce: false,
            hasUnseenMention: isUserMentioned,
          };
          feedObjectUserUnique = {
            ...newCommonFeedObjectUserUnique,
            id: v4(),
            commonId,
            updatedAt: newCommonFeedObjectUserUnique.createdAt,
          };
          await commonFeedObjectUserUniqueDb.add(
            newCommonFeedObjectUserUnique,
            commonId,
            dbConfig
          );
        }
      } catch (error: any) {
        if (!(error instanceof AlreadyExistsError)) {
          bail(error);
        }
        throw error;
      }
    },
    {
      retries: 3,
    }
  );

  if (isMessageOwner) {
    if (feedObjectUserUnique) {
      await commonFeedObjectUserUniqueDb.update(
        commonId,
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

    return member.userId;
  }

  const lastSeenId = feedObjectUserUnique?.lastSeen?.id;
  if (lastSeenId === discussionMessage.id) {
    return;
  }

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
    feedObjectUserUnique &&
    lastSeenAt &&
    dayjs(nextLastSeenObject.createdAt.toDate()).isAfter(lastSeenAt.toDate())
  ) {
    await commonFeedObjectUserUniqueDb.update(
      commonId,
      feedObjectUserUnique.id,
      {
        count: feedObjectUserUnique.count + 1,
        hasUnseenMention:
          feedObjectUserUnique.hasUnseenMention || isUserMentioned,
      },
      true,
      dbConfig
    );

    return member.userId;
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

  if (!isFeedObjectVisibleToMember(commonFeedObject, member)) {
    return;
  }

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
