import { governanceDb } from "../../../governance/db";
import { EVENT_TYPES } from "../../../shared/enums";
import {
  FeedObjectTypes,
  CIRCLE_TYPES,
  Common,
} from "../../../shared/interfaces";
import { DbOperationConfig, createEvent } from "../../../util/db";
import { findGovCircleWithIndex } from "../../../util/helpers";
import { commonsDb } from "../../db/common";
import { commonFeedDb } from "../../db/commonFeed";

export const createProjectCreatedCommonFeedObject = async (
  projectId: string,
  dbConfig?: DbOperationConfig
) => {
  const common = await commonsDb.get(projectId, true, dbConfig);
  const { directParent } = common;

  if (directParent?.commonId && directParent?.circleId) {
    const governance = await governanceDb.get(
      { commonId: directParent.commonId },
      true,
      dbConfig
    );

    const circle = findGovCircleWithIndex(
      governance.circles,
      directParent.circleId
    );

    if (circle.circle.type === CIRCLE_TYPES.project) {
      await createProjectCreationFeedItem(
        common,
        directParent.commonId,
        dbConfig
      );
      await createProjectFeedItem(
        common,
        directParent.commonId,
        directParent.circleId,
        dbConfig
      );
    }
  }
};

async function createProjectCreationFeedItem(
  common: Common,
  parentCommonId: string,
  dbConfig?: DbOperationConfig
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
    parentCommonId,
    dbConfig
  );

  await createEvent(
    {
      type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
      userId: founderId,
      objectIds: [parentCommonId, feedItem?.id || ""],
      data: {
        sourceAction: "create",
      },
    },
    dbConfig
  );
}

async function createProjectFeedItem(
  common: Common,
  parentCommonId: string,
  parentCircleId: string,
  dbConfig?: DbOperationConfig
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
    parentCommonId,
    dbConfig
  );

  await createEvent(
    {
      type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
      userId: founderId,
      objectIds: [parentCommonId, feedItem?.id || ""],
      data: {
        sourceAction: "create",
      },
    },
    dbConfig
  );
}
