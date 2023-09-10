import { Common } from "../../shared/interfaces";
import {
  CommonError,
  DbOperationType,
  createEventTransactional,
  db,
} from "../../util";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { commonsDb } from "../db/common";
import { EVENT_TYPES } from "../../shared/enums";
import {
  executeIncrementMemberStreamsCountsTransaction,
  getMembershipsWithProjectFeedObject,
} from "./incrementMemberStreamCounts";

export const removeCommonMember = async (
  common: Common,
  userId: string
): Promise<void> => {
  await db.runTransaction(async (transaction) => {
    const dbConfig = {
      transaction,
      type: DbOperationType.Transaction,
    } as const;
    const member = await CommonMembersSubcollectionDb.get(
      {
        commonId: common.id,
        userId,
      },
      false,
      dbConfig
    );

    if (!member) {
      throw new CommonError(
        `User (${userId}) is not part of common (${common})`
      );
    }

    const memberships = await getMembershipsWithProjectFeedObject(
      {
        member,
        commonId: common.id,
      },
      {
        type: DbOperationType.Transaction,
        transaction,
      }
    );

    const incrementArgs = Object.entries(
      member.unreadCountByStream || {}
    ).reduce(
      (acc, [streamId, unreadCount]) => {
        const streamIncrement = unreadCount > 0 ? -1 : 0;
        return {
          streamUnreadIncrement: acc.streamUnreadIncrement + streamIncrement,
          messageUnreadCountIncrementForStreams: {
            ...acc.messageUnreadCountIncrementForStreams,
            [streamId]: -1 * unreadCount,
          },
        };
      },
      { messageUnreadCountIncrementForStreams: {}, streamUnreadIncrement: 0 }
    );

    logger.info("Removing common member counters", {
      common,
      member: userId,
    });

    await executeIncrementMemberStreamsCountsTransaction(
      {
        memberships,
        commonId: common.id,
        ...incrementArgs,
      },
      transaction
    );

    logger.info("Removing common member", {
      common,
      member: userId,
    });

    await CommonMembersSubcollectionDb.transactional.delete({
      transaction,
      memberId: member.id,
      commonId: common.id,
    });

    const memberCount = common.memberCount > 1 ? common.memberCount - 1 : 0;

    await commonsDb.transactional.update(
      transaction,
      { memberCount },
      common.id
    );

    await createEventTransactional(
      {
        userId: userId,
        objectId: common.id,
        type: EVENT_TYPES.COMMON_MEMBER_REMOVED,
      },
      transaction
    );
  });
};
