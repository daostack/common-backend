import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { InboxItem } from "../shared/interfaces";
import { getUniqueIndexId } from "../users/db/inbox/constraints";
import {
  DbOperationConfig,
  DbOperationType,
  deleteOperation,
  runManagerTransaction,
  setOperation,
  whereOperation,
} from "../util";

const migration = async () => {
  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      type: DbOperationType.TransactionManager,
      manager,
    };
    const userDocs = await whereOperation(
      dbConfig,
      db.collection(COLLECTIONS.Users)
    ).then((snapshot) => snapshot.docs);
    await Promise.all(
      userDocs.map(async (userDoc) => {
        const existingIndexes = await whereOperation(
          dbConfig,
          userDoc.ref.collection(SUBCOLLECTIONS.InboxIndex)
        );
        await Promise.all(
          existingIndexes.docs.map(async (doc) => {
            await deleteOperation(dbConfig, doc.ref);
          })
        );

        const existingInboxItems = await whereOperation(
          dbConfig,
          userDoc.ref.collection(SUBCOLLECTIONS.Inbox)
        );

        const seenIndexes = new Set<string>();
        await Promise.all(
          existingInboxItems.docs.map(async (inboxDoc) => {
            const inboxItem = inboxDoc.data() as InboxItem;
            const uniqueKey = getUniqueIndexId(inboxItem);
            if (seenIndexes.has(uniqueKey)) {
              console.log(
                `Deleting duplicate inbox item ${inboxDoc.id} for user ${userDoc.id}`
              );
              await deleteOperation(dbConfig, inboxDoc.ref);
              return;
            }
            seenIndexes.add(uniqueKey);
            await setOperation(
              dbConfig,
              userDoc.ref.collection(SUBCOLLECTIONS.InboxIndex).doc(uniqueKey),
              {
                id: inboxDoc.id,
              }
            );
          })
        );
      })
    );
  });
};

(async () => await migration())();
