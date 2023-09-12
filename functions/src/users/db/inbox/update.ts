import { InboxItem } from "../../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  NotFoundError,
  updateOperation,
  whereOperation,
} from "../../../util";
import { InboxItemsSubcollection } from "./InboxCollection";

export const update = async (
  {
    itemId,
    userId,
    updatedAt,
  }: Pick<InboxItem, "itemId" | "updatedAt"> & { userId: string },
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
): Promise<InboxItem> => {
  const collectionRef = InboxItemsSubcollection(userId);
  const notFound = () => {
    return new NotFoundError(`itemId: ${itemId}`, collectionRef.path);
  };

  if (!itemId) {
    throw notFound();
  }

  const inboxDoc = await whereOperation(
    dbConfig,
    collectionRef.where("itemId", "==", itemId).limit(1)
  ).then((snapshot) => snapshot.docs[0]);
  if (!inboxDoc) {
    throw notFound();
  }

  const update = {
    updatedAt,
  };
  await updateOperation(dbConfig, inboxDoc.ref, update);

  return { ...inboxDoc.data(), ...update };
};
