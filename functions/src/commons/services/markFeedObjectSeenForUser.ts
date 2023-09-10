import { MarkFeedObjectSeenForUser } from "../../shared/schemas";
import { commonFeedDb } from "../db/commonFeed";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { Timestamp } from "firebase-admin/firestore";
import { discussionMessageDb } from "../../discussion/db";
import { CommonFeedObject, LastSeenEntity } from "../../shared/interfaces";
import dayjs from "dayjs";
import { isNil } from "lodash";
import { userDb } from "../../users/db";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { incrementMemberStreamCounts } from "../business/incrementMemberStreamCounts";
import { db } from "../../settings";
import { DbOperationType } from "../../util";

export const markFeedObjectSeenForUser = async ({
  feedObjectId,
  commonId,
  lastSeenId,
  userId,
  type,
}: MarkFeedObjectSeenForUser) => {
  const commonFeedObject = await commonFeedDb.getByObjectId(
    feedObjectId,
    commonId,
    true
  );

  const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
    feedObjectId,
    userId,
    commonId,
    false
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
        lastSeenAt,
        ...(!isNil(lastSeenId) && !isNil(type)
          ? { lastSeen: { id: lastSeenId, type } }
          : {}),
      },
      commonId
    );
  }

  if (!isNil(lastSeenId) && feedObjectUserUnique?.lastSeen?.id !== lastSeenId) {
    if (type !== LastSeenEntity.DiscussionMessage) {
      throw "Not implemented";
    }

    const currentLastSeenObject = feedObjectUserUnique?.lastSeen?.id
      ? await discussionMessageDb.getDiscussionMessage(
          feedObjectUserUnique?.lastSeen?.id,
          false
        )
      : null;

    const nextLastSeenObject = await discussionMessageDb.getDiscussionMessage(
      lastSeenId,
      true
    );

    if (
      !currentLastSeenObject ||
      dayjs(nextLastSeenObject.createdAt.toDate()).isAfter(
        currentLastSeenObject.createdAt.toDate()
      )
    ) {
      await commonFeedObjectUserUniqueDb.update(
        {
          lastSeen: {
            id: lastSeenId,
            type,
          },
          lastSeenAt,
          count: 0,
          seenOnce: true,
          seen: true,
        },
        feedObjectId,
        userId,
        commonId
      );
    }
  } else if (isNil(feedObjectUserUnique?.lastSeen)) {
    await commonFeedObjectUserUniqueDb.update(
      {
        count: 0,
        seenOnce: true,
        lastSeenAt,
        seen: true,
      },
      feedObjectId,
      userId,
      commonId
    );
  } else if (!isNil(lastSeenId) && !isNil(type)) {
    await commonFeedObjectUserUniqueDb.update(
      {
        lastSeen: {
          id: lastSeenId,
          type,
        },
        lastSeenAt,
        count: 0,
        seenOnce: true,
        seen: true,
      },
      feedObjectId,
      userId,
      commonId
    );
  } else {
    await commonFeedObjectUserUniqueDb.update(
      {
        lastSeenAt,
        seenOnce: true,
        seen: true,
      },
      feedObjectId,
      userId,
      commonId
    );
  }

  await userDb.update(userId, {
    inboxCounter: await getInboxCounter(userId),
  });

  await decreaseStreamCount(commonId, userId, commonFeedObject);
};

async function decreaseStreamCount(
  commonId: string,
  userId: string,
  commonFeedObject: CommonFeedObject
) {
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
      false,
      dbConfig
    );
    if (!member) {
      return;
    }

    const streamUnreadCount =
      (member.unreadCountByStream || {})[commonFeedObject.id] || 0;
    const streamIncrement = streamUnreadCount > 0 ? -1 : 0;
    const messageUnreadCountIncrement = -1 * streamUnreadCount;

    await incrementMemberStreamCounts(
      {
        commonId,
        member,
        streamUnreadIncrement: streamIncrement,
        messageUnreadCountIncrement,
        commonFeedObjectId: commonFeedObject.id,
      },
      transaction
    );
  });
}
