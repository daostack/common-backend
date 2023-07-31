import { MarkFeedObjectSeenForUser } from "../../shared/schemas";
import { commonFeedDb } from "../db/commonFeed";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { Timestamp } from "firebase-admin/firestore";
import { discussionMessageDb } from "../../discussion/db";
import { LastSeenEntity } from "../../shared/interfaces";
import dayjs from "dayjs";
import { isNil } from "lodash";
import { userDb } from "../../users/db";
import { getInboxCounter } from "../../users/business/getInboxCounter";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { db } from "../../settings";
import { DbOperationType } from "../../util";
import { getHierarchicalCommonMembership } from "../../util/getHierarchicalCommonMembership";

export const markFeedObjectSeenForUser = async ({
  feedObjectId,
  commonId,
  lastSeenId,
  userId,
  type,
}: MarkFeedObjectSeenForUser) => {
  await commonFeedDb.getByObjectId(feedObjectId, commonId, true);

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
      },
      feedObjectId,
      userId,
      commonId
    );
  }

  await userDb.update(userId, {
    inboxCounter: await getInboxCounter(userId),
  });

  await decreaseStreamCount(commonId, userId);
};

async function decreaseStreamCount(commonId: string, userId: string) {
  return db.runTransaction(async (transaction) => {
    const dbConfig = {
      type: DbOperationType.Transaction,
      transaction,
    } as const;
    const memberships = await getHierarchicalCommonMembership(
      userId,
      commonId,
      dbConfig
    );
    return Promise.all(
      memberships.map(async (membership) => {
        const currentAllUnreadCount =
          membership.member.allStreamsUnreadCount || 0;

        await CommonMembersSubcollectionDb.transactional.update({
          transaction,
          commonMemberId: membership.member.id,
          commonId: membership.commonId,
          update: {
            allStreamsUnreadCount: Math.max(0, currentAllUnreadCount - 1),
            ...(membership.commonId === commonId && {
              streamsUnreadCount: Math.max(
                0,
                (membership.member.streamsUnreadCount || 0) - 1
              ),
            }),
          },
        });
      })
    );
  });
}
