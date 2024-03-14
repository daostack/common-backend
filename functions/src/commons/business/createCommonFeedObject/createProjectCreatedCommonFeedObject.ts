import { governanceDb } from "../../../governance/db";
import { EVENT_TYPES } from "../../../shared/enums";
import { FeedObjectTypes, Common } from "../../../shared/interfaces";
import { DbOperationConfig, createEvent } from "../../../util/db";
import { commonsDb } from "../../db/common";
import { commonFeedDb } from "../../db/commonFeed";

export const createProjectCreatedCommonFeedObject = async (
  projectId: string,
  dbConfig?: DbOperationConfig
) => {
  const common = await commonsDb.get(projectId, true, dbConfig);
  const { directParent } = common;

  if (directParent?.commonId) {
    await createProjectCreationFeedItem(
      common,
      directParent.commonId,
      dbConfig
    );
    await createProjectFeedItem(common, directParent.commonId, dbConfig);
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
  dbConfig?: DbOperationConfig
) {
  const { founderId, createdAt, id } = common;
  const governance = await governanceDb.get({ commonId: id }, true, dbConfig);
  const circleVisibility =
    governance?.circles[0]?.accessLevel === "inherit"
      ? [governance.circles[0].id]
      : [];
  const feedItem = await commonFeedDb.add(
    {
      userId: founderId,
      createdAt: createdAt,
      data: {
        type: FeedObjectTypes.Project,
        id,
        discussionId: null,
      },
      circleVisibility,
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
