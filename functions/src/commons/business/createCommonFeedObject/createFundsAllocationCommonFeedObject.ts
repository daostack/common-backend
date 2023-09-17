import { discussionDb } from "../../../discussion/db";
import { proposalsDb } from "../../../proposals/db/proposals";
import { EVENT_TYPES } from "../../../shared/enums";
import { FeedObjectTypes } from "../../../shared/interfaces";
import { createEvent } from "../../../util/db";
import { commonFeedDb } from "../../db/commonFeed";

export const createFundsAllocationCommonFeedObject = async (
  proposalId: string
) => {
  const {
    data: {
      args: { proposerId, commonId },
    },
    id,
    createdAt,
    discussionId,
  } = await proposalsDb.get(proposalId, true);
  const discussion = await discussionDb.getDiscussion(discussionId, true);

  const feedItem = await commonFeedDb.add(
    {
      userId: proposerId,
      createdAt,
      data: {
        type: FeedObjectTypes.Proposal,
        id,
        discussionId,
      },
      circleVisibility: discussion.circleVisibilityByCommon?.[commonId] || [],
    },
    commonId
  );

  await createEvent({
    type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
    userId: proposerId,
    objectId: feedItem?.id,
  });
};
