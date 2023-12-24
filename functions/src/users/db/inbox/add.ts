import { v4 } from "uuid";
import { InboxItem } from "../../../shared/interfaces";
import {
  InboxItemsIndexSubcollection,
  InboxItemsSubcollection,
} from "./InboxCollection";
import {
  AlreadyExistsError,
  AnyTransactionOperationConfig,
  ArgumentError,
  getOperation,
  setOperation,
} from "../../../util";
import { getUniqueIndexId } from "./constraints";
import { Timestamp } from "firebase-admin/firestore";
import type { Except } from "type-fest";

export const add = async (
  { userId, ...doc }: Except<InboxItem, "updatedAt"> & { userId: string },
  dbConfig: AnyTransactionOperationConfig
) => {
  if (!doc.itemId) {
    throw new ArgumentError("itemId", doc.itemId);
  }
  const uniqueKey = getUniqueIndexId(doc);

  const existingInboxItemIndex = await getOperation(
    dbConfig,
    InboxItemsIndexSubcollection(userId).doc(uniqueKey)
  ).then((snapshot) => snapshot.data());

  if (existingInboxItemIndex) {
    throw new AlreadyExistsError("InboxItem");
  }

  const docId = v4();
  const inboxItem: InboxItem = {
    ...doc,
    updatedAt: Timestamp.now(),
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
