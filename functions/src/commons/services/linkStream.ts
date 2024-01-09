import { governanceDb } from "../../governance/db";
import { ACTIONS } from "../../shared/enums";
import { CIRCLE_TYPES, FeedObjectTypes } from "../../shared/interfaces";
import { LinkStreamPayload } from "../../shared/types";
import { hasPermission } from "../../users/business";
import { CommonError, TransactionManagerOperationConfig } from "../../util";
import { linkDiscussionFeedObject } from "../business/linkCommonFeedObject";
import { commonsDb } from "../db/common";
import { commonFeedDb } from "../db/commonFeed";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const linkStream = async (
  payload: LinkStreamPayload,
  dbConfig: TransactionManagerOperationConfig
) => {
  const { feedObjectId, sourceCommonId, targetCommonId, userId } = payload;
  const sourceCommonPromise = commonsDb.get(sourceCommonId, true, dbConfig);
  const targetCommonPromise = commonsDb.get(targetCommonId, true, dbConfig);
  const [
    feedObject,
    sourceCommon,
    targetCommon,
    sourceCommonParentGovernance,
    targetCommonParentGovernance,
    sourceCommonGovernance,
    targetCommonGovernance,
    sourceCommonMember,
    targetCommonMember,
  ] = await Promise.all([
    commonFeedDb.getByObjectId(feedObjectId, sourceCommonId, true, dbConfig),
    sourceCommonPromise,
    targetCommonPromise,
    sourceCommonPromise.then((common) => {
      if (!common.directParent) return null;
      return governanceDb.get(
        { commonId: common.directParent.commonId },
        true,
        dbConfig
      );
    }),
    targetCommonPromise.then((common) => {
      if (!common.directParent) return null;
      return governanceDb.get(
        { commonId: common.directParent.commonId },
        true,
        dbConfig
      );
    }),
    governanceDb.get({ commonId: sourceCommonId }, true, dbConfig),
    governanceDb.get({ commonId: targetCommonId }, true, dbConfig),
    CommonMembersSubcollectionDb.get(
      { commonId: sourceCommonId, userId },
      true,
      dbConfig
    ),
    CommonMembersSubcollectionDb.get(
      { commonId: targetCommonId, userId },
      true,
      dbConfig
    ),
  ]);

  const sourceCommonProjectCircle = Object.values(
    sourceCommonParentGovernance?.circles || {}
  ).find(
    (circle) =>
      circle.type === CIRCLE_TYPES.project &&
      circle.id === sourceCommon.directParent?.circleId
  );
  const targetCommonProjectCircle = Object.values(
    targetCommonParentGovernance?.circles || {}
  ).find(
    (circle) =>
      circle.type === CIRCLE_TYPES.project &&
      circle.id === targetCommon.directParent?.circleId
  );
  const isSourceCommonRoot = sourceCommon.directParent === null;
  const isTargetCommonRoot = targetCommon.directParent === null;
  const projectsInSameRootCommon = Boolean(
    sourceCommon.rootCommonId &&
      sourceCommon.rootCommonId === targetCommon.rootCommonId
  );

  // If the source and target commons are the same, then it is not allowed to link.
  // If the source and target commons are both root commons, then it is not allowed to link.
  // If the user does not have permission to link from the source common, then it is not allowed to link.
  // If the user does not have permission to link to the target common, then it is not allowed to link.
  let isAllowed =
    sourceCommonId !== targetCommonId &&
    hasPermission(
      {
        commonMember: sourceCommonMember,
        circles: sourceCommonGovernance.circles,
        action: ACTIONS.LINK_FROM_HERE,
      },
      false
    ) &&
    hasPermission(
      {
        commonMember: targetCommonMember,
        circles: targetCommonGovernance.circles,
        action: ACTIONS.LINK_TO_HERE,
      },
      false
    );

  if (isAllowed && feedObject.circleVisibility.length === 0) {
    // If the feed object is visible to all circles, then it is allowed to link
    isAllowed = true;
  } else if (
    isAllowed &&
    !(isSourceCommonRoot && isTargetCommonRoot) &&
    feedObject.circleVisibility.length === 1 &&
    feedObject.circleVisibility[0] &&
    feedObject.circleVisibility[0] === sourceCommonGovernance.circles[0]?.id &&
    ((projectsInSameRootCommon &&
      sourceCommonProjectCircle?.autoJoin &&
      targetCommonProjectCircle?.autoJoin) ||
      (isSourceCommonRoot &&
        targetCommon.rootCommonId === sourceCommon.id &&
        targetCommonProjectCircle?.autoJoin) ||
      (isTargetCommonRoot &&
        sourceCommon.rootCommonId === targetCommon.id &&
        sourceCommonProjectCircle?.autoJoin))
  ) {
    /**
     * It is allowed to link if:
     * AND:
     *  The feed object is visible to only one circle, and that circle is the base circle of the source common
     *  OR:
     *   If the source and target commons are in the same root common, and both projects are auto join
     *   If the source common is root common, and the target common is in the source common, and the target project is auto join.
     *   If the target common is root common, and the source common is in the target common, and the source project is auto join.
     */
    isAllowed = true;
  }

  if (!isAllowed) {
    throw new CommonError("Not allowed");
  }

  switch (feedObject.data.type) {
    case FeedObjectTypes.Discussion:
      await linkDiscussionFeedObject(
        {
          sourceCommonId,
          feedObject,
          targetCommonId,
          userId,
        },
        dbConfig
      );
      break;
    default:
      throw new Error("Not implemented");
  }
};
