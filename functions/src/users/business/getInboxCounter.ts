import { isNil } from "lodash";
import { chatChannelUserStatusDb } from "../../chat/db/chatChannelUserStatus";
import { InboxItemsSubcollection } from "../db/inbox/InboxCollection";
import { db } from "../../settings";
import { SUBCOLLECTIONS } from "../../shared/enums";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { QueryDocumentSnapshot } from "firebase-admin/firestore";
import { CommonFeedObjectUserUnique } from "../../shared/interfaces";
import { feedItemFollowsDb } from "../db/feedItemFollows";

export const getInboxCounter = async (userId: string) => {
  const [chatInboxItems, unreadFeedObjectUserObjects] = await Promise.all([
    InboxItemsSubcollection(userId)
      .get()
      .then((snapshot) => snapshot.docs.map((doc) => doc.data())),
    getUnreadFeedObjectUserObjects(userId),
  ]);
  const unreadFeedObjectIdSet = new Set(
    unreadFeedObjectUserObjects.map((item) => item.feedObjectId)
  );

  let count = 0;
  await Promise.all(
    chatInboxItems.map(async (item) => {
      if (item.type === "ChatChannel") {
        const chatChanelUserUnique = await chatChannelUserStatusDb.get(
          item.itemId,
          userId,
          false
        );

        if (
          !isNil(chatChanelUserUnique?.notSeenCount) &&
          Number(chatChanelUserUnique?.notSeenCount) > 0
        ) {
          count++;
        }
      } else if (item.type === "FeedItemFollow") {
        const feedItemFollow = await feedItemFollowsDb.getByObjectId(
          item.itemId,
          userId,
          false
        );
        if (
          feedItemFollow &&
          unreadFeedObjectIdSet.has(feedItemFollow.feedItemId)
        ) {
          count++;
        }
      }
    })
  );

  return count;
};

async function getUnreadFeedObjectUserObjects(userId: string) {
  const feedObjectUserDocs = (
    await db
      .collectionGroup(SUBCOLLECTIONS.CommonFeedObjectUserUnique)
      .where("userId", "==", userId)
      .get()
  ).docs as QueryDocumentSnapshot<CommonFeedObjectUserUnique>[];
  const unreadFeedObjectUserObjects: CommonFeedObjectUserUnique[] = [];
  await Promise.all(
    feedObjectUserDocs.map(async (doc) => {
      const feedObjectUserData = doc.data();
      const feedObjectDoc = await commonFeedDb.getByObjectId(
        feedObjectUserData.feedObjectId,
        feedObjectUserData.commonId,
        false
      );
      if (
        feedObjectDoc &&
        !feedObjectDoc.isDeleted &&
        (feedObjectUserData.count > 0 || !feedObjectUserData.seen)
      ) {
        unreadFeedObjectUserObjects.push(feedObjectUserData);
      }
    })
  );
  return unreadFeedObjectUserObjects;
}
