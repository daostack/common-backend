import { discussionCollection } from "../discussion/db/discussion/discussionCollection";
import {
  DbOperationType,
  runManagerTransaction,
  updateOperation,
} from "../util";

const migration = async () => {
  const discussionsSnap = await discussionCollection.get();
  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    await Promise.all(
      discussionsSnap.docs.map(async (discussionDoc) => {
        const discussion = discussionDoc.data();
        if (!discussion.linkedCommonIds) {
          await updateOperation(dbConfig, discussionDoc.ref, {
            linkedCommonIds: [],
          });
          console.log(`Updated discussion ${discussion.id}`);
        }
      })
    );
  });
};

(async () => await migration())();
