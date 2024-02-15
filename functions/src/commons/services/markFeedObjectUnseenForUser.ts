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
import { FeedObjectTypes } from "../../shared/interfaces";
import { discussionDb } from "../../discussion/db";
import { getDiscussionFeedItems } from "../business/getFeedItems";

export const markFeedObjectUnseenForUser = async (
  payload: MarkFeedObjectSeenForUser
) => {
  const { userId } = payload;
  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;

    const selectedCommonFeedObject = await commonFeedDb.getByObjectId(
      payload.feedObjectId,
      payload.commonId,
      true,
      dbConfig
    );

    let commonFeedObjects = [
      [selectedCommonFeedObject, payload.commonId] as const,
    ];
    if (selectedCommonFeedObject.data.type === FeedObjectTypes.Discussion) {
      const discussion = await discussionDb.getDiscussion(
        selectedCommonFeedObject.data.id,
        true,
        dbConfig
      );
      commonFeedObjects = await getDiscussionFeedItems(discussion, dbConfig);
    }

    await Promise.all(
      commonFeedObjects.map(async ([feedObject, commonId]) => {
        // eslint-disable-next-line prefer-const
        let feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
          feedObject.id,
          userId,
          commonId,
          false,
          dbConfig
        );

        if (!feedObjectUserUnique) {
          feedObjectUserUnique = await commonFeedObjectUserUniqueDb.add(
            {
              createdAt: Timestamp.now(),
              feedObjectId: feedObject.id,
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
          false,
          dbConfig
        );
        if (!commonMember) {
          return;
        }
        const memberships = await getMembershipsWithProjectFeedObject(
          {
            member: commonMember,
            commonId,
          },
          dbConfig
        );

        const unreadCount =
          commonMember.unreadCountByStream[feedObject.id] || 0;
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
            commonFeedObjectId: feedObject.id,
          },
          dbConfig
        );
      })
    );
  });
};
