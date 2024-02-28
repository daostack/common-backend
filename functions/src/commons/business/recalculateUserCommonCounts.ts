import { Timestamp } from "firebase-admin/firestore";
import { COMMON_STATE } from "../../shared/enums";
import {
  Common,
  CommonFeedObject,
  CommonFeedObjectUserUnique,
  CommonMember,
  FeedObjectTypes,
} from "../../shared/interfaces";
import { TransactionManagerOperationConfig, whereOperation } from "../../util";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { CommonsCollection } from "../db/common/CommonsCollection";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { isFeedObjectVisibleToMember } from "./isFeedObjectVisibleToMember";
import { discussionMessageCollection } from "../../discussion/db/discussionMessage";
import { commonsDb } from "../db/common";
import { getDefaultTracer } from "../../shared/utils";

export async function recalculateUserCommonCounts(
  {
    common,
    userId,
  }: {
    common: Common;
    userId: string;
  },
  dbConfig: TransactionManagerOperationConfig
) {
  const tracer = getDefaultTracer();
  await tracer.startActiveSpan("recalculateUserCommonCounts", async (span) => {
    try {
      const rootCommon =
        common.rootCommonId && common.rootCommonId !== common.id
          ? await commonsDb.get(common.rootCommonId, false)
          : common;
      if (!rootCommon) {
        return;
      }

      span.setAttribute("rootCommonId", rootCommon.id);
      span.setAttribute("userId", userId);

      const commonTree = await getCommonTree(
        {
          commonId: rootCommon.id,
          userId,
        },
        dbConfig
      );
      const memberUpdates = await aggregateMemberCountUpdates(commonTree);
      await Promise.all(
        memberUpdates.map(async (memberUpdate) => {
          if (!memberUpdate.id) {
            return;
          }
          await CommonMembersSubcollectionDb.update(
            {
              commonId: memberUpdate.commonId,
              commonMemberId: memberUpdate.id,
              update: {
                streamsUnreadCount: memberUpdate.streamsUnreadCount,
                streamsUnseenCount: memberUpdate.streamsUnseenCount,
                allStreamsUnreadCount: memberUpdate.allStreamsUnreadCount,
                unreadCountByStream: memberUpdate.unreadCountByStream,
                streamsUnreadCountByProjectStream:
                  memberUpdate.streamsUnreadCountByProjectStream,
                unreadCountByProjectStream:
                  memberUpdate.unreadCountByProjectStream,
              },
            },
            dbConfig
          );
        })
      );
    } finally {
      span.end();
    }
  });
}

type SubcommonStructure = {
  id: string;
  member?: CommonMember;
  feedObjects: {
    item: CommonFeedObject;
    status?: CommonFeedObjectUserUnique;
  }[];
  children: SubcommonStructure[];
};

type MemberCountUpdate = {
  id?: string;
  commonId: string;
} & Pick<
  CommonMember,
  | "streamsUnreadCount"
  | "streamsUnseenCount"
  | "allStreamsUnreadCount"
  | "unreadCountByStream"
  | "streamsUnreadCountByProjectStream"
  | "unreadCountByProjectStream"
>;
async function aggregateMemberCountUpdates(
  node: SubcommonStructure
): Promise<MemberCountUpdate[]> {
  let updates: MemberCountUpdate[] = [];

  // Initialize a new member object
  let newMemberUpdate: MemberCountUpdate = {
    id: node.member?.id,
    commonId: node.id,
    streamsUnseenCount: 0,
    streamsUnreadCount: 0,
    allStreamsUnreadCount: 0,
    unreadCountByStream: {},
    streamsUnreadCountByProjectStream: {},
    unreadCountByProjectStream: {},
  };

  const member = node.member;
  if (member) {
    await Promise.all(
      node.feedObjects.map(async (feedObject) => {
        let unreadCount: number;

        if (feedObject.status?.seenOnce) {
          unreadCount = feedObject.status.count;
          if (feedObject.item.id === "66d53e1f-c14b-4927-a2cd-77655c650749") {
            console.log({ status: feedObject.status });
          }
        } else {
          let createdAt: Timestamp;
          if (
            feedObject.item.createdAt.toMillis() > member.joinedAt.toMillis()
          ) {
            createdAt = feedObject.item.createdAt;
          } else {
            createdAt = member.joinedAt;
          }
          let discussionId: string;
          if (feedObject.item.data.type === FeedObjectTypes.Discussion) {
            discussionId = feedObject.item.data.id;
          } else if (feedObject.item.data.discussionId) {
            discussionId = feedObject.item.data.discussionId;
          } else {
            return;
          }
          const messagesCountSinceJoin = await discussionMessageCollection
            .where("createdAt", ">=", createdAt)
            .where("discussionId", "==", discussionId)
            .orderBy("createdAt", "desc")
            .count()
            .get()
            .then((snapshot) => {
              return snapshot.data().count;
            });
          if (feedObject.item.id === "66d53e1f-c14b-4927-a2cd-77655c650749") {
            console.log({
              createdAtSource:
                feedObject.item.createdAt.toMillis() >
                member.joinedAt.toMillis()
                  ? "feedObject"
                  : "memberJoin",
              messagesCountSinceJoin,
            });
          }
          unreadCount = messagesCountSinceJoin;
        }
        const streamUnreadIncrement =
          unreadCount !== undefined && unreadCount > 0 ? 1 : 0;
        const streamUnseenIncrement =
          feedObject.status &&
          !feedObject.status.seen &&
          feedObject.status.seenOnce
            ? 1
            : 0;
        newMemberUpdate.streamsUnreadCount += streamUnreadIncrement;
        newMemberUpdate.streamsUnseenCount += streamUnseenIncrement;
        newMemberUpdate.allStreamsUnreadCount +=
          streamUnreadIncrement + streamUnseenIncrement;
        newMemberUpdate.unreadCountByStream[feedObject.item.id] = unreadCount;
      })
    );
  }

  // Aggregate counts from children
  await Promise.all(
    node.children.map(async (child) => {
      const deepChildMemberUpdates = await aggregateMemberCountUpdates(child);
      const projectId = child.id;
      const projectFeedObject = node.feedObjects.find(
        (feedObject) =>
          feedObject.item.data.type === FeedObjectTypes.Project &&
          feedObject.item.data.id === projectId &&
          feedObject.item.isDeleted === false
      );
      // The last update is the one for the current child
      const projectUpdate =
        deepChildMemberUpdates.length > 0
          ? deepChildMemberUpdates[deepChildMemberUpdates.length - 1]
          : undefined;
      if (projectFeedObject) {
        newMemberUpdate.allStreamsUnreadCount +=
          projectUpdate?.allStreamsUnreadCount ?? 0;
        newMemberUpdate.streamsUnreadCountByProjectStream[
          projectFeedObject.item.id
        ] = projectUpdate?.allStreamsUnreadCount ?? 0;
        newMemberUpdate.unreadCountByProjectStream[projectFeedObject.item.id] =
          projectUpdate
            ? Object.values(projectUpdate.unreadCountByStream).reduce(
                (a, b) => a + b,
                0
              ) +
              Object.values(projectUpdate.unreadCountByProjectStream).reduce(
                (a, b) => a + b,
                0
              )
            : 0;
      }

      updates = updates.concat(deepChildMemberUpdates);
    })
  );

  updates.push(newMemberUpdate);

  return updates;
}

async function getCommonTree(
  {
    commonId,
    userId,
  }: {
    commonId: string;
    userId: string;
  },
  dbConfig: TransactionManagerOperationConfig
) {
  const result: SubcommonStructure = {
    id: commonId,
    feedObjects: [],
    member: undefined,
    children: [],
  };
  const seenCommonIds = new Set<string>();
  await createCommonTreeInternal(
    {
      commonId,
      userId,
    },
    result,
    seenCommonIds,
    dbConfig
  );
  return result;
}

async function createCommonTreeInternal(
  {
    commonId,
    userId,
  }: {
    commonId: string;
    userId: string;
  },
  mutableStruct: SubcommonStructure,
  seenCommonIds = new Set<string>(),
  dbConfig: TransactionManagerOperationConfig
) {
  if (seenCommonIds.has(commonId)) {
    return;
  }
  seenCommonIds.add(commonId);

  const feedObjectsPromise = whereOperation(
    dbConfig,
    CommonFeedSubcollection(commonId).where("isDeleted", "==", false)
  ).then(async (snap) => {
    return Promise.all(
      snap.docs.map(async (feedObjectDoc) => {
        const feedObject = feedObjectDoc.data();
        const status = await commonFeedObjectUserUniqueDb.get(
          feedObjectDoc.id,
          userId,
          commonId,
          false,
          dbConfig
        );
        return {
          item: feedObject,
          status,
        };
      })
    );
  });

  const promises: Promise<unknown>[] = [
    CommonMembersSubcollectionDb.get(
      { commonId, userId },
      false,
      dbConfig
    ).then((member) => {
      // Set member if it exists
      mutableStruct.member = member;
      if (!member) {
        return;
      }
      return feedObjectsPromise.then((feedObjects) => {
        // Set feed objects
        mutableStruct.feedObjects = feedObjects.filter((feedObject) => {
          if (!isFeedObjectVisibleToMember(feedObject.item, member)) {
            return false;
          }
          return true;
        });
      });
    }),
    // Runs outside of transaction as common does not need to be locked
    CommonsCollection.where("directParent.commonId", "==", commonId)
      .get()
      .then((snapshot) => {
        if (snapshot.empty) {
          return;
        }
        return Promise.all(
          snapshot.docs.map(async (commonDoc) => {
            const common = commonDoc.data();
            if (common.state !== COMMON_STATE.ACTIVE) {
              return;
            }
            const subcommon: SubcommonStructure = {
              id: commonDoc.id,
              children: [],
              feedObjects: [],
              member: undefined,
            };
            const struct = await createCommonTreeInternal(
              {
                commonId: commonDoc.id,
                userId,
              },
              subcommon,
              seenCommonIds,
              dbConfig
            );
            if (struct) {
              // Set children
              mutableStruct.children.push(subcommon);
            }
          })
        );
      }),
    feedObjectsPromise,
  ];

  await Promise.all(promises);

  return mutableStruct;
}
