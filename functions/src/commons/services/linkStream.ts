import { FeedObjectTypes } from "../../shared/interfaces";
import { LinkStreamPayload } from "../../shared/types";
import { TransactionManagerOperationConfig } from "../../util";
import { linkDiscussionFeedObject } from "../business/linkCommonFeedObject";
import { commonFeedDb } from "../db/commonFeed";

export const linkStream = async (
  payload: LinkStreamPayload,
  dbConfig: TransactionManagerOperationConfig
) => {
  const { feedObjectId, sourceCommonId, targetCommonId, userId } = payload;
  const feedObject = await commonFeedDb.getByObjectId(
    feedObjectId,
    sourceCommonId,
    true,
    dbConfig
  );
  switch (feedObject.data.type) {
    case FeedObjectTypes.Discussion:
      await linkDiscussionFeedObject(
        {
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
