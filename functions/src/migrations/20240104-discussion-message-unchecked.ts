import { discussionMessageCollection } from "../discussion/db/discussionMessage";
import {
  DbOperationType,
  runManagerTransaction,
  updateOperation,
} from "../util";

const migration = async () => {
  const discussionMessagesSnap = await discussionMessageCollection.get();
  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    await Promise.all(
      discussionMessagesSnap.docs.map(async (discussionMessageDoc) => {
        await updateOperation(dbConfig, discussionMessageDoc.ref, {
          hasUncheckedItems: false,
        });
      })
    );
  });
};

(async () => await migration())();
