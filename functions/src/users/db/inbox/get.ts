import { InboxItem } from "../../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  whereOperation,
} from "../../../util";
import { NotFoundError } from "../../../util/errors";
import { InboxItemsSubcollection } from "./InboxCollection";

async function get(
  itemId: string,
  userId: string,
  throws: true,
  dbConfig: DbOperationConfig
): Promise<InboxItem | never>;
async function get(
  itemId: string,
  userId: string,
  throws: false,
  dbConfig: DbOperationConfig
): Promise<InboxItem | undefined>;
async function get(
  itemId: string,
  userId: string,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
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

  const inboxItem = inboxDoc?.data();
  if (throws === true) {
    if (inboxItem) return inboxItem;
    else throw notFound();
  }

  return inboxItem;
}

export { get };
