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

type IncreaseMemberStreamCounts2Args = {
  commonId: string;
  streamIncrement: number;
  messageUnreadCountIncrement: number;
  commonFeedObject: CommonFeedObject;
  member: CommonMember;
};
export async function incrementMemberStreamCounts(
  args: IncreaseMemberStreamCounts2Args
) {
  const {
    member,
    commonId,
    streamIncrement,
    messageUnreadCountIncrement,
    commonFeedObject,
  } = args;
  return db.runTransaction(async (transaction) => {
    const dbConfig = {
      type: DbOperationType.Transaction,
      transaction,
    } as const;

    const memberships = await getHierarchicalCommonMembership(
      member.userId,
      commonId,
      dbConfig
    );

    const membershipsWithProjectFeedObject = await Promise.all(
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

    return Promise.all(
      membershipsWithProjectFeedObject.map(async (membership) => {
        const currentAllUnreadCount =
          membership.member.allStreamsUnreadCount || 0;
        const unreadCountByStream = membership.member.unreadCountByStream || {};
        const unreadCountByProjectStream =
          membership.member.unreadCountByProjectStream || {};
        const streamsUnreadCountByProjectStream =
          membership.member.streamsUnreadCountByProjectStream || {};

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
              streamsUnreadCount: Math.max(
                0,
                (membership.member.streamsUnreadCount || 0) + streamIncrement
              ),
              unreadCountByStream: {
                ...unreadCountByStream,
                [commonFeedObject.id]: Math.max(
                  0,
                  (unreadCountByStream[commonFeedObject.id] || 0) +
                    messageUnreadCountIncrement
                ),
              },
            }),
            ...(membership.commonId !== commonId &&
              membership.projectFeedObject?.id && {
                unreadCountByProjectStream: {
                  ...unreadCountByProjectStream,
                  [membership.projectFeedObject.id]: Math.max(
                    0,
                    (unreadCountByProjectStream[
                      membership.projectFeedObject.id
                    ] || 0) + messageUnreadCountIncrement
                  ),
                },
                streamsUnreadCountByProjectStream: {
                  ...streamsUnreadCountByProjectStream,
                  [membership.projectFeedObject.id]: Math.max(
                    0,
                    (streamsUnreadCountByProjectStream[
                      membership.projectFeedObject.id
                    ] || 0) + streamIncrement
                  ),
                },
              }),
          },
        });
      })
    );
  });
}
