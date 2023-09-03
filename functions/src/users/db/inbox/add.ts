import { v4 } from "uuid";
import { InboxItem } from "../../../shared/interfaces";
import {
  InboxItemsIndexSubcollection,
  InboxItemsSubcollection,
} from "./InboxCollection";
import { Timestamp } from "firebase-admin/firestore";
import {
  AlreadyExistsError,
  TransactionManagerOperationConfig,
  TransactionOperationConfig,
  getOperation,
  setOperation,
} from "../../../util";

type AddInboxParams = {
  itemId: string;
  userId: string;
  type: InboxItem["type"];
  updatedAt: Timestamp;
};

export const add = async (
  { itemId, userId, type, updatedAt }: AddInboxParams,
  dbConfig: TransactionManagerOperationConfig | TransactionOperationConfig
) => {
  if (!itemId) {
    throw new Error("itemId is required");
  }
  const uniqueKey = `${type}_${itemId}`;

  const existingInboxItemIndex = await getOperation(
    dbConfig,
    InboxItemsIndexSubcollection(userId).doc(uniqueKey)
  ).then((snapshot) => snapshot.data());

  if (existingInboxItemIndex) {
    throw new AlreadyExistsError("InboxItem");
  }

  const docId = v4();
  const inboxItem: InboxItem = {
    itemId,
    type,
    updatedAt,
  };

  await setOperation(
    dbConfig,
    InboxItemsIndexSubcollection(userId).doc(uniqueKey),
    {
      id: docId,
    }
  );
  await setOperation(
    dbConfig,
    InboxItemsSubcollection(userId).doc(docId),
    inboxItem
  );

  return inboxItem;
};
