import { DbOperationConfig, createEvent, updateOperation } from "../../util";
import { EVENT_TYPES } from "../../shared/enums";
import { CommonFeedObject } from "../../shared/interfaces";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";
import { commonFeedDb } from "../db/commonFeed";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { FieldValue } from "firebase-admin/firestore";

export async function unlinkDiscussionFeedObject(
  args: {
    feedObject: CommonFeedObject;
    commonId: string;
    userId: string;
  },
  dbConfig: DbOperationConfig
) {
  const { feedObject, commonId, userId } = args;
  await commonFeedDb.deleteDocument(
    CommonFeedSubcollection(commonId).doc(feedObject.id),
    dbConfig
  );
  await updateOperation(
    dbConfig,
    discussionCollection.doc(feedObject.data.id),
    {
      [`notionByCommon.${commonId}`]: FieldValue.delete(),
      linkedCommonIds: FieldValue.arrayRemove(commonId),
    }
  );
  await createEvent(
    {
      type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED,
      objectIds: [commonId, feedObject.id],
      userId,
      data: {
        sourceAction: "unlink",
      },
    },
    dbConfig
  );
}
