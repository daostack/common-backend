import { governanceDb } from "../../governance/db";
import { ACTIONS } from "../../shared/enums";
import { FeedObjectTypes } from "../../shared/interfaces";
import { UnlinkStreamPayload } from "../../shared/types";
import { hasPermission } from "../../users/business";
import { TransactionManagerOperationConfig } from "../../util";
import { unlinkDiscussionFeedObject } from "../business/unlinkCommonFeedObject";
import { commonFeedDb } from "../db/commonFeed";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const unlinkStream = async (
  payload: UnlinkStreamPayload,
  dbConfig: TransactionManagerOperationConfig
) => {
  const { feedObjectId, commonId, userId } = payload;
  const feedObject = await commonFeedDb.getByObjectId(
    feedObjectId,
    commonId,
    true,
    dbConfig
  );
  const governance = await governanceDb.get({ commonId }, true, dbConfig);
  const commonMember = await CommonMembersSubcollectionDb.get(
    { commonId, userId },
    true,
    dbConfig
  );

  hasPermission(
    {
      commonMember,
      circles: governance.circles,
      action: ACTIONS.HIDE_OR_UNHIDE_DISCUSSION,
    },
    true
  );

  switch (feedObject.data.type) {
    case FeedObjectTypes.Discussion:
      await unlinkDiscussionFeedObject(
        {
          commonId,
          feedObject,
          userId,
        },
        dbConfig
      );
      break;
    default:
      throw new Error("Unsupported feed object type");
  }
};
