import { isNil } from "lodash";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { DISCUSSION_PREDEFINED_TYPES, EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { commonFeedDb } from "../db/commonFeed";
import { inboxItemDb } from "../../users/db/inbox";
import { createSystemMessagesOnCommonMemberAdded } from "../business/createSystemMessagesOnCommonMemberAdded";
import { db } from "../../settings";
import { governanceDb } from "../../governance/db";
import { assignCircleActionArgs } from "../../shared/schemas";
import { assignCircleToMemberAction } from "../../proposals/business";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const onCommonMemberAdded = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_MEMBER_ADDED }
) => {
  const { userId, objectId: commonId } = event;

  if (isNil(commonId) || isNil(userId)) return;

  const results = await Promise.allSettled([
    followGeneralDiscussion(commonId, userId),
    createSystemMessagesOnCommonMemberAdded(commonId, userId),
    autoJoinChildrenCircles(commonId, userId),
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
      .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.GENERAL)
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

async function autoJoinChildrenCircles(commonId: string, userId: string) {
  const governance = await governanceDb.get({ commonId }, true);
  const commonMember = await CommonMembersSubcollectionDb.get(
    { userId, commonId },
    true
  );
  const circlesToAutoJoin = Object.values(governance.circles).filter(
    (circle) => circle.autoJoin && !commonMember.circleIds.includes(circle.id)
  );
  await db.runTransaction(async (transaction) => {
    await Promise.all(
      circlesToAutoJoin.map(async (circle) => {
        const validatedPayload = await assignCircleActionArgs.validate({
          circleId: circle.id,
          commonId,
          userId,
        });
        await assignCircleToMemberAction(validatedPayload, transaction);
      })
    );
  });
}
