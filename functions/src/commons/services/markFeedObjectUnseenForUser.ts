import { MarkFeedObjectSeenForUser } from "../../shared/schemas";
import { commonFeedDb } from "../db/commonFeed";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { Timestamp } from "firebase-admin/firestore";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { CommonError, DbOperationType } from "../../util";
import { db } from "../../settings";
import {
  executeIncrementMemberStreamCountsTransaction,
  getMembershipsWithProjectFeedObject,
} from "../business/incrementMemberStreamCounts";

export const markFeedObjectUnseenForUser = async ({
  feedObjectId,
  commonId,
  userId,
}: MarkFeedObjectSeenForUser) => {
  // eslint-disable-next-line prefer-const
  let [commonFeedObject, feedObjectUserUnique] = await Promise.all([
    commonFeedDb.getByObjectId(feedObjectId, commonId, true),
    commonFeedObjectUserUniqueDb.get(feedObjectId, userId, commonId, false),
  ]);

  if (!feedObjectUserUnique) {
    feedObjectUserUnique = await commonFeedObjectUserUniqueDb.add(
      {
        createdAt: Timestamp.now(),
        feedObjectId,
        userId,
        count: 0,
        seenOnce: false,
        seen: false,
      },
      commonId
    );
  }

  await db.runTransaction(async (transaction) => {
    const dbConfig = {
      transaction,
      type: DbOperationType.Transaction,
    } as const;
    if (!feedObjectUserUnique) {
      return;
    }
    const commonMember = await CommonMembersSubcollectionDb.get(
      { commonId, userId },
      true,
      dbConfig
    );
    const memberships = await getMembershipsWithProjectFeedObject(
      {
        member: commonMember,
        commonId,
      },
      {
        type: DbOperationType.Transaction,
        transaction,
      }
    );

    const unreadCount =
      commonMember.unreadCountByStream[commonFeedObject.id] || 0;
    if (unreadCount > 0) {
      throw new CommonError(
        "Cannot mark feed object unseen if there are unread messages"
      );
    }

    commonFeedObjectUserUniqueDb.transactional.update(
      transaction,
      commonId,
      feedObjectUserUnique.id,
      {
        seen: false,
      }
    );

    await executeIncrementMemberStreamCountsTransaction(
      {
        memberships,
        commonId,
        streamUnreadIncrement: 0,
        streamUnseenIncrement: 1,
        messageUnreadCountIncrement: 0,
        commonFeedObjectId: commonFeedObject.id,
      },
      transaction
    );
  });
};
