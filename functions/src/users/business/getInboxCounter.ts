import { isNil } from "lodash";
import { chatChannelUserStatusDb } from "../../chat/db/chatChannelUserStatus";
import { InboxItemsSubcollection } from "../db/inbox/InboxCollection";
import { db } from "../../settings";
import { SUBCOLLECTIONS } from "../../shared/enums";

export const getInboxCounter = async (userId: string) => {
  const commonFeedObjectUserUniqueCount =
    (
      await db
        .collectionGroup(SUBCOLLECTIONS.CommonFeedObjectUserUnique)
        .where("userId", "==", userId)
        .where("count", ">", 0)
        .count()
        .get()
    )?.data()?.count ?? 0;

  const chatInboxItems =
    (
      await InboxItemsSubcollection(userId)
        .where("type", "==", "ChatChannel")
        .get()
    ).docs?.map((doc) => doc.data()) ?? [];

  let chatInboxNewCount = 0;

  await Promise.all(
    chatInboxItems.map(async (item) => {
      const chatChanelUserUnique = await chatChannelUserStatusDb.get(
        item.itemId,
        userId,
        false
      );

      if (
        !isNil(chatChanelUserUnique?.notSeenCount) &&
        Number(chatChanelUserUnique?.notSeenCount) > 0
      ) {
        chatInboxNewCount++;
      }
    })
  );

  return commonFeedObjectUserUniqueCount + chatInboxNewCount;
};
