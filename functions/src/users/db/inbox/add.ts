import { v4 } from "uuid";
import { InboxItem } from "../../../shared/interfaces";
import { InboxItemsSubcollection } from "./InboxCollection";
import { Timestamp } from "firebase-admin/firestore";

export const add = async ({
  itemId,
  userId,
  type,
  updatedAt,
}: {
  itemId: string;
  userId: string;
  type: InboxItem["type"];
  updatedAt: Timestamp;
}) => {
  if (!userId || !itemId || !type) return;

  const existingInboxItem = await InboxItemsSubcollection(userId)
    .where("itemId", "==", itemId)
    .where("type", "==", type)
    .get();

  if (!existingInboxItem.empty) return existingInboxItem.docs[0].data();

  const inboxItem: InboxItem = {
    itemId,
    type,
    updatedAt,
  };

  await InboxItemsSubcollection(userId).doc(v4()).set(inboxItem);

  return inboxItem;
};
