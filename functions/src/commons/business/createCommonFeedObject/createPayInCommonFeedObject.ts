import { paymentDb } from "../../../payments/db/payments";
import { EVENT_TYPES } from "../../../shared/enums";
import { FeedObjectTypes } from "../../../shared/interfaces";
import { DbOperationConfig, createEvent } from "../../../util/db";
import { commonFeedDb } from "../../db/commonFeed";

export const createPayInCommonFeedObject = async (
  paymentId: string,
  dbConfig?: DbOperationConfig
) => {
  const {
    userId,
    id,
    commonId,
    createdAt,
    type: paymentType,
    price,
  } = await paymentDb.get(paymentId, true, dbConfig);

  const feedItem = await commonFeedDb.add(
    {
      userId,
      createdAt,
      data: {
        type: FeedObjectTypes.PayIn,
        id,
        paymentType,
        price,
        discussionId: null,
      },
      circleVisibility: [],
    },
    commonId,
    dbConfig
  );

  await createEvent(
    {
      type: EVENT_TYPES.NEW_FEED_ITEM_CREATED,
      userId: userId,
      objectIds: [commonId, feedItem?.id || ""],
      data: {
        sourceAction: "create",
      },
    },
    dbConfig
  );
};
