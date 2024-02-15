import { isNil } from "lodash";
import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { incrementMemberStreamCounts } from "../business/incrementMemberStreamCounts";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../util";
import { commonFeedDb } from "../db/commonFeed";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { Timestamp } from "firebase-admin/firestore";

export const onFeedItemLinked = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_FEED_ITEM_LINKED }
) => {
  const { objectIds = [] } = event;

  const [sourceCommonId, sourceFeedItemId, targetCommonId, linkedFeedItemId] =
    objectIds;
  if (isNil(sourceFeedItemId) || isNil(linkedFeedItemId)) return;

  const [sourceFeedItem, linkedFeedItem] = await Promise.all([
    commonFeedDb.unsafe_getByObjectId(sourceFeedItemId, sourceCommonId, false),
    commonFeedDb.unsafe_getByObjectId(linkedFeedItemId, targetCommonId, false),
  ]);

  if (!sourceFeedItem || !linkedFeedItem) return;

  const [sourceCommonMembers, targetCommonMembers] = await Promise.all([
    CommonMembersSubcollectionDb.getMany({ commonId: sourceCommonId }),
    CommonMembersSubcollectionDb.getMany({ commonId: targetCommonId }),
  ]);

  const sharedMembers = sourceCommonMembers.filter((member) =>
    targetCommonMembers.some(
      (targetMember) => targetMember.userId === member.userId
    )
  );
  // const targetOnlyMembers = targetCommonMembers.filter(
  //   (targetMember) =>
  //     !sharedMembers.some((member) => targetMember.userId === member.userId)
  // );

  await Promise.all(
    sharedMembers.map(async (member) => {
      await runManagerTransaction(async (manager) => {
        const dbConfig: DbOperationConfig = {
          type: DbOperationType.TransactionManager,
          manager,
        };

        const sourceUserStatus = await commonFeedObjectUserUniqueDb.get(
          sourceFeedItemId,
          member.userId,
          sourceCommonId,
          false,
          dbConfig
        );

        let targetUserStatus = await commonFeedObjectUserUniqueDb.get(
          linkedFeedItemId,
          member.userId,
          targetCommonId,
          false,
          dbConfig
        );

        if (!targetUserStatus) {
          const unreadCount = sourceUserStatus?.count ?? 0;
          await commonFeedObjectUserUniqueDb.add(
            {
              userId: member.userId,
              lastSeen: sourceUserStatus?.lastSeen,
              lastSeenAt: sourceUserStatus?.lastSeenAt,
              count: unreadCount,
              feedObjectId: linkedFeedItemId,
              seenOnce: sourceUserStatus?.seenOnce ?? false,
              seen: sourceUserStatus?.seen ?? false,
              hasUnseenMention: sourceUserStatus?.hasUnseenMention ?? false,
              createdAt: Timestamp.now(),
            },
            targetCommonId,
            dbConfig
          );

          await incrementMemberStreamCounts(
            {
              commonId: targetCommonId,
              streamUnreadIncrement: 1,
              messageUnreadCountIncrement: unreadCount,
              commonFeedObjectId: linkedFeedItemId,
              member,
            },
            dbConfig
          );
        }
      });
    })
  );
};
