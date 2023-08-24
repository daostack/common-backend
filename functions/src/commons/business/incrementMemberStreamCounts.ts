import { Transaction } from "firebase-admin/firestore";
import { db } from "../../settings";
import {
  CommonFeedObject,
  CommonMember,
  FeedObjectTypes,
} from "../../shared/interfaces";
import { DbOperationType, whereOperation } from "../../util";
import { getHierarchicalCommonMembership } from "../../util/getHierarchicalCommonMembership";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

type incrementMemberStreamCountsArgs = {
  commonId: string;
  streamUnreadIncrement: number;
  streamUnseenIncrement?: number;
  messageUnreadCountIncrement: number;
  commonFeedObjectId: string;
  member: CommonMember;
};
export async function incrementMemberStreamCounts(
  args: incrementMemberStreamCountsArgs,
  transaction?: Transaction
) {
  if (transaction) {
    return incrementMemberStreamCountsTransaction(args, transaction);
  }
  return db.runTransaction((transaction) =>
    incrementMemberStreamCountsTransaction(args, transaction)
  );
}

async function incrementMemberStreamCountsTransaction(
  args: incrementMemberStreamCountsArgs,
  transaction: Transaction
) {
  const { member, commonId } = args;
  const memberships = await getMembershipsWithProjectFeedObject(
    { member, commonId },
    transaction
  );
  return executeIncrementMemberStreamCountsTransaction(
    {
      commonFeedObjectId: args.commonFeedObjectId,
      commonId: args.commonId,
      streamUnreadIncrement: args.streamUnreadIncrement,
      streamUnseenIncrement: args.streamUnseenIncrement,
      messageUnreadCountIncrement: args.messageUnreadCountIncrement,
      memberships,
    },
    transaction
  );
}

export async function getMembershipsWithProjectFeedObject(
  args: {
    member: CommonMember;
    commonId: string;
  },
  transaction: Transaction
) {
  const { member, commonId } = args;

  const dbConfig = {
    type: DbOperationType.Transaction,
    transaction,
  } as const;

  const memberships = await getHierarchicalCommonMembership(
    member.userId,
    commonId,
    dbConfig
  );

  return Promise.all(
    memberships.map(async (membership) => {
      if (!membership.childCommonId) {
        return {
          ...membership,
          projectFeedObject: undefined,
        };
      }
      const projectFeedObject = await whereOperation(
        dbConfig,
        CommonFeedSubcollection(membership.commonId)
          .where("data.id", "==", membership.childCommonId)
          .where("data.type", "==", FeedObjectTypes.Project)
          .where("isDeleted", "==", false)
      ).then((snap) => snap.docs[0]?.data() as CommonFeedObject | undefined);

      return {
        ...membership,
        projectFeedObject,
      };
    })
  );
}

export async function executeIncrementMemberStreamCountsTransaction(
  args: {
    memberships: {
      projectFeedObject?: CommonFeedObject;
      parentCommonId?: string;
      childCommonId?: string;
      commonId: string;
      member: CommonMember;
    }[];
    commonId: string;
    streamUnreadIncrement: number;
    streamUnseenIncrement?: number;
    messageUnreadCountIncrement: number;
    commonFeedObjectId: string;
  },
  transaction: Transaction
) {
  const {
    memberships,
    messageUnreadCountIncrement,
    streamUnreadIncrement,
    streamUnseenIncrement,
    commonId,
    commonFeedObjectId,
  } = args;

  return Promise.all(
    memberships.map(async (membership) => {
      const currentAllUnreadCount =
        membership.member.allStreamsUnreadCount || 0;
      const unreadCountByStream = membership.member.unreadCountByStream || {};
      const unreadCountByProjectStream =
        membership.member.unreadCountByProjectStream || {};
      const streamsUnreadCountByProjectStream =
        membership.member.streamsUnreadCountByProjectStream || {};
      const streamsUnreadCount = membership.member.streamsUnreadCount || 0;
      const streamsUnseenCount = membership.member.streamsUnseenCount || 0;
      const unreadCountForStream = unreadCountByStream[commonFeedObjectId] || 0;
      const streamsUnreadCountForProjectStream = membership.projectFeedObject
        ?.id
        ? streamsUnreadCountByProjectStream[membership.projectFeedObject.id] ||
          0
        : 0;
      const unreadCountForProjectStream = membership.projectFeedObject?.id
        ? unreadCountByProjectStream[membership.projectFeedObject.id] || 0
        : 0;

      let streamIncrement = streamUnreadIncrement;
      if (streamUnseenIncrement !== undefined) {
        streamIncrement += streamUnseenIncrement;
      }
      await CommonMembersSubcollectionDb.transactional.update({
        transaction,
        commonMemberId: membership.member.id,
        commonId: membership.commonId,
        update: {
          allStreamsUnreadCount: Math.max(
            0,
            currentAllUnreadCount + streamIncrement
          ),
          ...(membership.commonId === commonId && {
            ...(streamUnseenIncrement !== undefined && {
              streamsUnseenCount: Math.max(
                0,
                streamsUnseenCount + streamUnseenIncrement
              ),
            }),
            streamsUnreadCount: Math.max(
              0,
              streamsUnreadCount + streamIncrement
            ),
            unreadCountByStream: {
              ...unreadCountByStream,
              [commonFeedObjectId]: Math.max(
                0,
                unreadCountForStream + messageUnreadCountIncrement
              ),
            },
          }),
          ...(membership.commonId !== commonId &&
            membership.projectFeedObject?.id && {
              unreadCountByProjectStream: {
                ...unreadCountByProjectStream,
                [membership.projectFeedObject.id]: Math.max(
                  0,
                  unreadCountForProjectStream + messageUnreadCountIncrement
                ),
              },
              streamsUnreadCountByProjectStream: {
                ...streamsUnreadCountByProjectStream,
                [membership.projectFeedObject.id]: Math.max(
                  0,
                  streamsUnreadCountForProjectStream + streamIncrement
                ),
              },
            }),
        },
      });
    })
  );
}

export async function executeIncrementMemberStreamsCountsTransaction(
  args: {
    memberships: {
      projectFeedObject?: CommonFeedObject;
      parentCommonId?: string;
      childCommonId?: string;
      commonId: string;
      member: CommonMember;
    }[];
    commonId: string;
    streamUnreadIncrement: number;
    streamUnseenIncrement?: number;
    messageUnreadCountIncrementForStreams: Record<string, number>;
  },
  transaction: Transaction
) {
  const {
    memberships,
    messageUnreadCountIncrementForStreams,
    streamUnreadIncrement,
    streamUnseenIncrement,
    commonId,
  } = args;

  return Promise.all(
    memberships.map(async (membership) => {
      const currentAllUnreadCount =
        membership.member.allStreamsUnreadCount || 0;
      const unreadCountByStream = membership.member.unreadCountByStream || {};
      const unreadCountByProjectStream =
        membership.member.unreadCountByProjectStream || {};
      const streamsUnreadCountByProjectStream =
        membership.member.streamsUnreadCountByProjectStream || {};
      const streamsUnreadCount = membership.member.streamsUnreadCount || 0;
      const streamsUnseenCount = membership.member.streamsUnseenCount || 0;
      const streamsUnreadCountForProjectStream = membership.projectFeedObject
        ?.id
        ? streamsUnreadCountByProjectStream[membership.projectFeedObject.id] ||
          0
        : 0;
      const unreadCountForProjectStream = membership.projectFeedObject?.id
        ? unreadCountByProjectStream[membership.projectFeedObject.id] || 0
        : 0;

      const totalMessagesUnreadIncrement = Object.values(
        messageUnreadCountIncrementForStreams
      ).reduce((acc, count) => acc + count, 0);

      let streamIncrement = streamUnreadIncrement;
      if (streamUnseenIncrement !== undefined) {
        streamIncrement += streamUnseenIncrement;
      }
      await CommonMembersSubcollectionDb.transactional.update({
        transaction,
        commonMemberId: membership.member.id,
        commonId: membership.commonId,
        update: {
          allStreamsUnreadCount: Math.max(
            0,
            currentAllUnreadCount + streamIncrement
          ),
          ...(membership.commonId === commonId && {
            ...(streamUnseenIncrement !== undefined && {
              streamsUnseenCount: Math.max(
                0,
                streamsUnseenCount + streamUnseenIncrement
              ),
            }),
            streamsUnreadCount: Math.max(
              0,
              streamsUnreadCount + streamIncrement
            ),
            unreadCountByStream: {
              ...unreadCountByStream,
              ...Object.entries(messageUnreadCountIncrementForStreams).reduce(
                (acc, [streamId, increment]) => ({
                  ...acc,
                  [streamId]: Math.max(
                    0,
                    (unreadCountByStream[streamId] || 0) + increment
                  ),
                }),
                {} as Record<string, number>
              ),
            },
          }),
          ...(membership.commonId !== commonId &&
            membership.projectFeedObject?.id && {
              unreadCountByProjectStream: {
                ...unreadCountByProjectStream,
                [membership.projectFeedObject.id]: Math.max(
                  0,
                  unreadCountForProjectStream + totalMessagesUnreadIncrement
                ),
              },
              streamsUnreadCountByProjectStream: {
                ...streamsUnreadCountByProjectStream,
                [membership.projectFeedObject.id]: Math.max(
                  0,
                  streamsUnreadCountForProjectStream + streamIncrement
                ),
              },
            }),
        },
      });
    })
  );
}
