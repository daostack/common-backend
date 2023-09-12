import {
  AnyTransactionOperationConfig,
  NotFoundError,
  deleteOperation,
  whereOperation,
} from "../../../util";
import {
  InboxItemsIndexSubcollection,
  InboxItemsSubcollection,
} from "./InboxCollection";
import { getUniqueIndexId } from "./constraints";

export const deleteInboxItem = async (
  userId: string,
  itemId: string,
  dbConfig: AnyTransactionOperationConfig
) => {
  const collectionRef = InboxItemsSubcollection(userId);
  const notFound = () => {
    return new NotFoundError(`itemId: ${itemId}`, collectionRef.path);
  };

  if (!itemId) {
    throw notFound();
  }

  logger.notice(`deleteInboxItem ID: ${itemId}`);

  const inboxDoc = await whereOperation(
    dbConfig,
    collectionRef.where("itemId", "==", itemId).limit(1)
  ).then((snapshot) => snapshot.docs[0]);
  if (!inboxDoc) {
    throw notFound();
  }

  const inboxItem = inboxDoc.data();
  await deleteOperation(dbConfig, inboxDoc.ref);
  await deleteOperation(
    dbConfig,
    InboxItemsIndexSubcollection(userId).doc(
      getUniqueIndexId(inboxItem.type, inboxItem.itemId)
    )
  );
};
