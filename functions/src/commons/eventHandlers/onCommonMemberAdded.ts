import { isNil } from "lodash";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { DISCUSSION_PREDEFINED_TYPES, EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { commonFeedDb } from "../db/commonFeed";
import { inboxItemDb } from "../../users/db/inbox";
import { createSystemMessagesOnCommonMemberAdded } from "../business/createSystemMessagesOnCommonMemberAdded";
import { db } from "../../settings";

export const onCommonMemberAdded = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_MEMBER_ADDED }
) => {
  const { userId, objectId: commonId } = event;

  if (isNil(commonId) || isNil(userId)) return;

  const [generalDiscussion] = (
    await discussionCollection
      .where("commonId", "==", commonId)
      .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.GENERAL)
      .get()
  ).docs;

  if (generalDiscussion) {
    const feedItemId = generalDiscussion.id;
    const feedItem = await commonFeedDb.get(feedItemId, commonId, true);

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

  await createSystemMessagesOnCommonMemberAdded(commonId, userId);
};
