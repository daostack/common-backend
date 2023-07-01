import { v4 } from "uuid";
import { InboxItem } from "../../../shared/interfaces";
import { InboxItemsSubcollection } from "./InboxCollection";
import { Timestamp, Transaction } from "firebase-admin/firestore";
import { genericWhere } from "../../../util";

type AddInboxParams = {
  itemId: string;
  userId: string;
  type: InboxItem["type"];
  updatedAt: Timestamp;
};

export const add = async ({
  itemId,
  userId,
  type,
  updatedAt,
}: AddInboxParams) => {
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

export const addTransactional = async (
  params: AddInboxParams,
  { transaction }: { transaction: Transaction }
) => {
  const { itemId, userId, type, updatedAt } = params;
  if (!userId || !itemId || !type) return;

  const existingInboxItem = await genericWhere<InboxItem>(
    InboxItemsSubcollection(userId),
    {
      itemId,
      type,
    },
    { transaction }
  );

  if (existingInboxItem.length > 0) return existingInboxItem[0];

  const inboxItem: InboxItem = {
    itemId,
    type,
    updatedAt,
  };

  transaction.set(InboxItemsSubcollection(userId).doc(v4()), inboxItem);

  return inboxItem;
};
