import { isNil } from "lodash";
import { chatChannelUserStatusDb } from "../../chat/db/chatChannelUserStatus";
import { COMMON_STATE } from "../../shared/enums";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { InboxItem } from "../../shared/interfaces";
import { feedItemFollowsDb } from "../db/feedItemFollows";
import { commonsDb } from "../../commons/db/common";
import { commonFeedObjectUserUniqueDb } from "../../commons/db/CommonFeedObjectUserUnique";

export const isInboxItemUnread = async (item: InboxItem, userId: string) => {
  let isUnread = false;
  if (item.type === "ChatChannel") {
    const chatChanelUserUnique = await chatChannelUserStatusDb.get(
      item.itemId,
      userId,
      false
    );

    isUnread =
      !isNil(chatChanelUserUnique?.notSeenCount) &&
      Number(chatChanelUserUnique?.notSeenCount) > 0;
  } else if (item.type === "FeedItemFollow") {
    const feedItemFollow = await feedItemFollowsDb.getByObjectId(
      item.itemId,
      userId,
      false
    );
    if (feedItemFollow) {
      const [feedObjectDoc, common, feedObjectUserData] = await Promise.all([
        commonFeedDb.getByObjectId(
          feedItemFollow.feedItemId,
          feedItemFollow.commonId,
          false
        ),
        commonsDb.get(feedItemFollow.commonId, false),
        commonFeedObjectUserUniqueDb.get(
          feedItemFollow.feedItemId,
          userId,
          feedItemFollow.commonId,
          false
        ),
      ]);
      isUnread = Boolean(
        feedObjectDoc &&
          !feedObjectDoc.isDeleted &&
          common?.state === COMMON_STATE.ACTIVE &&
          feedObjectUserData &&
          (feedObjectUserData.count > 0 || !feedObjectUserData.seen)
      );
    }
  }

  return isUnread;
};
