import { isNil } from "lodash";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { DISCUSSION_PREDEFINED_TYPES, EVENT_TYPES } from "../../shared/enums";
import { CommonMember, Governance, IEvent } from "../../shared/interfaces";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { commonFeedDb } from "../db/commonFeed";
import { inboxItemDb } from "../../users/db/inbox";
import { createSystemMessagesOnCommonMemberAdded } from "../business/createSystemMessagesOnCommonMemberAdded";
import { autoJoinChildrenCircles } from "../business/autoJoinChildrenCircles";
import { commonsDb } from "../db/common";
import { governanceDb } from "../../governance/db";
import {
  AlreadyExistsError,
  DbOperationType,
  runManagerTransaction,
} from "../../util";
import { follow } from "../services/follow";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { extractFeedItemDataForInbox } from "../../users/business/feedItemInbox";
import { commonFeedObjectUserUniqueDb } from "../db/CommonFeedObjectUserUnique";
import { canAddFeedItemToInbox } from "../business/canAddFeedItemToInbox";

export const onCommonMemberAdded = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_MEMBER_ADDED }
) => {
  const { userId, objectId: commonId } = event;

  if (isNil(commonId) || isNil(userId)) return;

  const [common, governance, commonMember] = await Promise.all([
    commonsDb.get(commonId, true),
    governanceDb.get({ commonId }, true),
    CommonMembersSubcollectionDb.get({ commonId, userId }, true),
  ]);
  const commonCircle = common?.directParent
    ? Object.values(
        (
          await governanceDb.get(
            { commonId: common.directParent.commonId },
            true
          )
        ).circles
      ).find((circle) => circle.id === common.directParent?.circleId)
    : undefined;

  const results = await Promise.allSettled([
    followGeneralDiscussion(commonId, userId),
    followAndJoinCircles({ commonId, commonMember, governance, userId }),
    ...(!commonCircle?.autoJoin
      ? [createSystemMessagesOnCommonMemberAdded(commonId, userId)]
      : []),
  ]);

  const errors = results.filter((result) => result.status === "rejected");
  if (errors.length > 0) {
    console.error(
      `Error onCommonMemberAdded: ${JSON.stringify(errors, null, 2)}`
    );
  }
};

async function followAndJoinCircles(args: {
  commonId: string;
  commonMember: CommonMember;
  governance: Governance;
  userId: string;
}) {
  const { commonId, commonMember, governance, userId } = args;
  if (governance.autoFollow) {
    await follow({ commonId, commonMember, followMethod: "governance" });
  }

  await autoJoinChildrenCircles(commonId, userId);
}

async function followGeneralDiscussion(commonId: string, userId: string) {
  const [generalDiscussion] = (
    await discussionCollection
      .where("commonId", "==", commonId)
      .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.HOME)
      .get()
  ).docs;

  if (generalDiscussion) {
    const feedItemId = generalDiscussion.id;
    const feedItem = await commonFeedDb.get(
      {
        id: feedItemId,
        commonId,
      },
      true
    );

    await runManagerTransaction(async (manager) => {
      const dbConfig = {
        manager,
        type: DbOperationType.TransactionManager,
      } as const;
      try {
        const follow = await feedItemFollowsDb.add(
          {
            type: feedItem.data.type,
            feedItemId: feedItem.id,
            emailSubscribed: true,
            pushSubscribed: true,
            commonId,
          },
          userId,
          dbConfig
        );
        const feedObjectUserUnique = await commonFeedObjectUserUniqueDb.get(
          feedItem.id,
          userId,
          commonId,
          false,
          dbConfig
        );
        const unread =
          !feedObjectUserUnique ||
          feedObjectUserUnique.count > 0 ||
          !feedObjectUserUnique.seen;
        if (canAddFeedItemToInbox(feedItem)) {
          await inboxItemDb.add(
            {
              type: "FeedItemFollow",
              itemId: follow.id,
              userId,
              commonId,
              itemUpdatedAt: feedItem.updatedAt,
              unread,
              ...extractFeedItemDataForInbox(feedItem),
            },
            dbConfig
          );
        }
      } catch (error) {
        if (!(error instanceof AlreadyExistsError)) {
          throw error;
        }
      }
    });
  }
}
