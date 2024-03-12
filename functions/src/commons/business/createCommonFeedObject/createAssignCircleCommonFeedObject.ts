import { discussionDb } from "../../../discussion/db";
import { proposalsDb } from "../../../proposals/db/proposals";
import { EVENT_TYPES } from "../../../shared/enums";
import { FeedObjectTypes, AssignCircle } from "../../../shared/interfaces";
import { DbOperationConfig, createEvent } from "../../../util/db";
import { commonFeedDb } from "../../db/commonFeed";

export const createAssignCircleCommonFeedObject = async (
  proposalId: string,
  dbConfig?: DbOperationConfig
) => {
  const {
    data: {
      args: { proposerId, commonId, images, files },
    },
    id,
    createdAt,
    discussionId,
  } = (await proposalsDb.get(proposalId, true)) as AssignCircle;
  const discussion = await discussionDb.getDiscussion(
    discussionId,
    true,
    dbConfig
  );

  try {
    const joinCommonFeedItem = await commonFeedDb.add(
      {
        userId: proposerId,
        createdAt,
        data: {
          type: FeedObjectTypes.Proposal,
          id,
          discussionId,
          hasFiles: !!files?.length,
          hasImages: !!images?.length,
        },
        circleVisibility: discussion.circleVisibilityByCommon?.[commonId] || [],
      },
      commonId,
      dbConfig
    );

    await createEvent(
      {
        type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
        userId: proposerId,
        objectIds: [commonId, joinCommonFeedItem?.id || ""],
        data: {
          sourceAction: "create",
        },
      },
      dbConfig
    );
  } catch (e) {
    logger.error("A project circle without common was found", {
      proposalId,
      e,
    });
  }
};
