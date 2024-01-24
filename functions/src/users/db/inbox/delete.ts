import {
  DocumentSnapshot,
  QueryDocumentSnapshot,
} from "firebase-admin/firestore";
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
import { InboxItem } from "../../../shared/interfaces";

export const deleteInboxDocument = async (
  inboxDoc: DocumentSnapshot<InboxItem> | QueryDocumentSnapshot<InboxItem>,
  dbConfig: AnyTransactionOperationConfig
) => {
  const inbox = inboxDoc.data();
  if (!inbox) {
    throw new NotFoundError(inboxDoc.id, inboxDoc.ref.parent.path);
  }
  await deleteOperation(dbConfig, inboxDoc.ref);
  const userId = inboxDoc.ref.parent.parent?.id;
  if (!userId) {
    throw new NotFoundError(inboxDoc.id, inboxDoc.ref.parent.parent?.path);
  }
  await deleteOperation(
    dbConfig,
    InboxItemsIndexSubcollection(userId).doc(getUniqueIndexId(inbox))
  );
  return inboxDoc;
};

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

  await deleteInboxDocument(inboxDoc, dbConfig);
};
