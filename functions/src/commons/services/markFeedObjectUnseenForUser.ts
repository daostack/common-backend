import { MarkFeedObjectSeenForUser } from "../../shared/schemas";
import { commonFeedDb } from "../db/commonFeed";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { Timestamp } from "firebase-admin/firestore";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import {
  CommonError,
  DbOperationType,
  runManagerTransaction,
} from "../../util";
import {
  executeIncrementMemberStreamCountsTransaction,
  getMembershipsWithProjectFeedObject,
} from "../business/incrementMemberStreamCounts";

export const markFeedObjectUnseenForUser = async ({
  feedObjectId,
  commonId,
  userId,
}: MarkFeedObjectSeenForUser) => {
  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;

    // eslint-disable-next-line prefer-const
    let [commonFeedObject, feedObjectUserUnique] = await Promise.all([
      commonFeedDb.getByObjectId(feedObjectId, commonId, true, dbConfig),
      commonFeedObjectUserUniqueDb.get(
        feedObjectId,
        userId,
        commonId,
        false,
        dbConfig
      ),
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
          hasUnseenMention: false,
        },
        commonId,
        dbConfig
      );
    }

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
      dbConfig
    );

    const unreadCount =
      commonMember.unreadCountByStream[commonFeedObject.id] || 0;
    if (unreadCount > 0) {
      throw new CommonError(
        "Cannot mark feed object unseen if there are unread messages"
      );
    }

    await commonFeedObjectUserUniqueDb.update(
      commonId,
      feedObjectUserUnique.id,
      {
        seen: false,
      },
      true,
      dbConfig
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
      dbConfig
    );
  });
};
