import { MarkFeedObjectSeenForUser } from "../../shared/schemas";
import { commonFeedDb } from "../db/commonFeed";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { Timestamp } from "firebase-admin/firestore";
import { discussionMessageDb } from "../../discussion/db";
import {
  CommonFeedObject,
  CommonFeedObjectUserUnique,
  LastSeenEntity,
} from "../../shared/interfaces";
import dayjs from "dayjs";
import { isNil } from "lodash";
import { userDb } from "../../users/db";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { incrementMemberStreamCounts } from "../business/incrementMemberStreamCounts";
import { TransactionManagerOperationConfig } from "../../util";

export const markFeedObjectSeenForUser = async (
  {
    feedObjectId,
    commonId,
    lastSeenId,
    userId,
    type,
  }: MarkFeedObjectSeenForUser,
  dbConfig: TransactionManagerOperationConfig
) => {
  const commonFeedObject = await commonFeedDb.getByObjectId(
    feedObjectId,
    commonId,
    true,
    dbConfig
  );

  const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
    feedObjectId,
    userId,
    commonId,
    false,
    dbConfig
  );

  const lastSeenAt = Timestamp.now();

  if (!feedObjectUserUnique) {
    return await commonFeedObjectUserUniqueDb.add(
      {
        createdAt: Timestamp.now(),
        feedObjectId,
        userId,
        count: 0,
        seenOnce: true,
        seen: true,
        hasUnseenMention: false,
        lastSeenAt,
        ...(!isNil(lastSeenId) && !isNil(type)
          ? { lastSeen: { id: lastSeenId, type } }
          : {}),
      },
      commonId,
      dbConfig
    );
  }

  if (!isNil(lastSeenId) && feedObjectUserUnique?.lastSeen?.id !== lastSeenId) {
    if (type !== LastSeenEntity.DiscussionMessage) {
      throw "Not implemented";
    }

    const currentLastSeenId = feedObjectUserUnique?.lastSeen?.id;
    let currentLastSeenAt = feedObjectUserUnique?.lastSeenAt;
    if (currentLastSeenId) {
      const currentLastSeenObject =
        await discussionMessageDb.getDiscussionMessage(
          currentLastSeenId,
          false
        );
      if (currentLastSeenObject?.createdAt) {
        currentLastSeenAt = currentLastSeenObject?.createdAt;
      }
    }

    const nextLastSeenObject = await discussionMessageDb.getDiscussionMessage(
      lastSeenId,
      true,
      dbConfig
    );

    const nextLastSeenAt = dayjs(nextLastSeenObject.createdAt.toDate());

    if (
      !currentLastSeenAt ||
      nextLastSeenAt.isAfter(currentLastSeenAt.toDate()) ||
      (lastSeenId !== currentLastSeenId &&
        nextLastSeenAt.isSameOrBefore(currentLastSeenAt.toDate()))
    ) {
      await commonFeedObjectUserUniqueDb.update(
        commonId,
        feedObjectUserUnique.id,
        {
          lastSeen: {
            id: lastSeenId,
            type,
          },
          lastSeenAt,
          count: 0,
          seenOnce: true,
          seen: true,
          hasUnseenMention: false,
        },
        true,
        dbConfig
      );
    }
  } else if (isNil(feedObjectUserUnique?.lastSeen)) {
    await commonFeedObjectUserUniqueDb.update(
      commonId,
      feedObjectUserUnique.id,
      {
        count: 0,
        seenOnce: true,
        lastSeenAt,
        seen: true,
      },
      true,
      dbConfig
    );
  } else if (!isNil(lastSeenId) && !isNil(type)) {
    await commonFeedObjectUserUniqueDb.update(
      commonId,
      feedObjectUserUnique.id,
      {
        lastSeen: {
          id: lastSeenId,
          type,
        },
        lastSeenAt,
        count: 0,
        seenOnce: true,
        seen: true,
        hasUnseenMention: false,
      },
      true,
      dbConfig
    );
  } else {
    await commonFeedObjectUserUniqueDb.update(
      commonId,
      feedObjectUserUnique.id,
      {
        lastSeenAt,
        seenOnce: true,
        seen: true,
        hasUnseenMention: false,
      },
      true,
      dbConfig
    );
  }

  await userDb.update(
    userId,
    {
      inboxCounter: await getInboxCounter(userId),
    },
    dbConfig
  );

  await decreaseStreamCount(
    commonId,
    userId,
    commonFeedObject,
    feedObjectUserUnique,
    dbConfig
  );
};

async function decreaseStreamCount(
  commonId: string,
  userId: string,
  commonFeedObject: CommonFeedObject,
  feedObjectUserUnique: CommonFeedObjectUserUnique,
  dbConfig: TransactionManagerOperationConfig
) {
  const member = await CommonMembersSubcollectionDb.get(
    {
      commonId,
      userId,
    },
    false,
    dbConfig
  );
  if (!member) {
    return;
  }

  const streamUnreadCount =
    (member.unreadCountByStream || {})[commonFeedObject.id] || 0;
  const streamIncrement =
    streamUnreadCount > 0 || !feedObjectUserUnique.seen ? -1 : 0;
  const messageUnreadCountIncrement = -1 * streamUnreadCount;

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
