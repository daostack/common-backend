import { isNil } from "lodash";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { DISCUSSION_PREDEFINED_TYPES, EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { commonFeedDb } from "../db/commonFeed";
import { inboxItemDb } from "../../users/db/inbox";
import { createSystemMessagesOnCommonMemberAdded } from "../business/createSystemMessagesOnCommonMemberAdded";
import { db } from "../../settings";
import { autoJoinChildrenCircles } from "../business/autoJoinChildrenCircles";
import { commonsDb } from "../db/common";
import { governanceDb } from "../../governance/db";

export const onCommonMemberAdded = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_MEMBER_ADDED }
) => {
  const { userId, objectId: commonId } = event;

  if (isNil(commonId) || isNil(userId)) return;

  const common = await commonsDb.get(commonId, true);
  const commonCircle = !isNil(common?.directParent?.circleId)
    ? Object.values(
        (
          await governanceDb.get(
            { commonId: common?.directParent?.commonId },
            true
          )
        ).circles
      ).find((circle) => circle.id === common?.directParent?.circleId)
    : null;

  const results = await Promise.allSettled([
    followGeneralDiscussion(commonId, userId),
    autoJoinChildrenCircles(commonId, userId),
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

    const follow = await feedItemFollowsDb.add(
      {
        type: feedItem.data.type,
        feedItemId: feedItem.id,
        emailSubscribed: true,
        pushSubscribed: true,
        commonId,
      },
      userId
    );

    if (follow) {
      await db.runTransaction(async (transaction) => {
        await inboxItemDb.transactional.add(
          {
            type: "FeedItemFollow",
            itemId: follow.id,
            userId,
            updatedAt: feedItem.updatedAt,
          },
          { transaction }
        );
      });
    }
  }
}
