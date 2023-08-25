import { governanceDb } from "../../../governance/db";
import { EVENT_TYPES } from "../../../shared/enums";
import {
  FeedObjectTypes,
  CIRCLE_TYPES,
  Common,
} from "../../../shared/interfaces";
import { createEvent } from "../../../util/db";
import { findGovCircleWithIndex } from "../../../util/helpers";
import { commonsDb } from "../../db/common";
import { commonFeedDb } from "../../db/commonFeed";

export const createProjectCreatedCommonFeedObject = async (
  projectId: string
) => {
  const common = await commonsDb.get(projectId, true);
  const { directParent } = common;

  if (directParent?.commonId && directParent?.circleId) {
    const governance = await governanceDb.get(
      { commonId: directParent.commonId },
      true
    );

    const circle = findGovCircleWithIndex(
      governance.circles,
      directParent.circleId
    );

    if (circle.circle.type === CIRCLE_TYPES.project) {
      await createProjectCreationFeedItem(common, directParent.commonId);
      await createProjectFeedItem(
        common,
        directParent.commonId,
        directParent.circleId
      );
    }
  }
};

async function createProjectCreationFeedItem(
  common: Common,
  parentCommonId: string
) {
  const { founderId, createdAt, id } = common;
  const feedItem = await commonFeedDb.add(
    {
      userId: founderId,
      createdAt: createdAt,
      data: {
        type: FeedObjectTypes.ProjectCreation,
        id,
        discussionId: null,
      },
      circleVisibility: [],
    },
    parentCommonId
  );

  await createEvent({
    type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
    userId: founderId,
    objectIds: [id, feedItem?.id || ""],
  });
}

async function createProjectFeedItem(
  common: Common,
  parentCommonId: string,
  parentCircleId: string
) {
  const { founderId, createdAt, id } = common;
  const feedItem = await commonFeedDb.add(
    {
      userId: founderId,
      createdAt: createdAt,
      data: {
        type: FeedObjectTypes.Project,
        id,
        discussionId: null,
      },
      circleVisibility: [parentCircleId],
    },
    parentCommonId
  );

  await createEvent({
    type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
    userId: founderId,
    objectIds: [id, feedItem?.id || ""],
  });
}
