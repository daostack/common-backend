import { discussionDb } from "../../../discussion/db";
import { governanceDb } from "../../../governance/db";
import { proposalsDb } from "../../../proposals/db/proposals";
import { EVENT_TYPES } from "../../../shared/enums";
import {
  FeedObjectTypes,
  CIRCLE_TYPES,
  AssignCircle,
} from "../../../shared/interfaces";
import { DbOperationConfig, createEvent } from "../../../util/db";
import { findGovCircleWithIndex } from "../../../util/helpers";
import { commonsDb } from "../../db/common";
import { commonFeedDb } from "../../db/commonFeed";

export const createAssignCircleCommonFeedObject = async (
  proposalId: string,
  dbConfig?: DbOperationConfig
) => {
  const {
    data: {
      args: { proposerId, commonId, circleId, images, files },
    },
    id,
    createdAt,
    discussionId,
  } = (await proposalsDb.get(proposalId, true)) as AssignCircle;
  const [governance, discussion] = await Promise.all([
    governanceDb.get({ commonId }, true, dbConfig),
    discussionDb.getDiscussion(discussionId, true, dbConfig),
  ]);
  const circle = findGovCircleWithIndex(governance.circles, circleId);

  try {
    if (circle.circle.type === CIRCLE_TYPES.project) {
      const projectCommon = await commonsDb.getSubcommonByCircleId(
        commonId,
        circleId,
        true,
        dbConfig
      );

      const joinCommonFeedItem = await commonFeedDb.add(
        {
          userId: proposerId,
          createdAt,
          data: {
            type: FeedObjectTypes.JoinCommon,
            id,
            discussionId,
            hasFiles: !!files?.length,
            hasImages: !!images?.length,
          },
          circleVisibility: [],
        },
        projectCommon.id,
        dbConfig
      );

      await createEvent(
        {
          type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
          userId: proposerId,
          objectIds: [projectCommon.id, joinCommonFeedItem?.id || ""],
          data: {
            sourceAction: "create",
          },
        },
        dbConfig
      );

      await commonFeedDb.add(
        {
          userId: proposerId,
          createdAt,
          data: {
            type: FeedObjectTypes.JoinProjectInCommon,
            id,
            discussionId,
            hasFiles: !!files?.length,
            hasImages: !!images?.length,
          },
          circleVisibility:
            discussion.circleVisibilityByCommon?.[commonId] || [],
        },
        commonId,
        dbConfig
      );
    } else {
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
          circleVisibility:
            discussion.circleVisibilityByCommon?.[commonId] || [],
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
    }
  } catch (e) {
    logger.error("A project circle without common was found", {
      proposalId,
      e,
    });
  }
};
