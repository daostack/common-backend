import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { CommonFeedObjectUserUnique } from "../shared/interfaces";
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
    const commonDocs = await whereOperation(
      dbConfig,
      db.collection(COLLECTIONS.Commons)
    ).then((snapshot) => snapshot.docs);
    await Promise.all(
      commonDocs.map(async (commonDoc) => {
        const existingIndexes = await whereOperation(
          dbConfig,
          commonDoc.ref.collection(
            SUBCOLLECTIONS.CommonFeedObjectUserUniqueIndex
          )
        );
        await Promise.all(
          existingIndexes.docs.map(async (doc) => {
            await deleteOperation(dbConfig, doc.ref);
          })
        );

        const existingUserStatuses = await whereOperation(
          dbConfig,
          commonDoc.ref.collection(SUBCOLLECTIONS.CommonFeedObjectUserUnique)
        );

        const seenIndexes = new Set<string>();
        await Promise.all(
          existingUserStatuses.docs.map(async (userStatusDoc) => {
            const userStatus =
              userStatusDoc.data() as CommonFeedObjectUserUnique;
            const uniqueKey = `${userStatus.feedObjectId}_${userStatus.userId}`;
            if (seenIndexes.has(uniqueKey)) {
              console.log(
                `Deleting duplicate status ${uniqueKey} for common ${commonDoc.id}`
              );
              await deleteOperation(dbConfig, userStatusDoc.ref);
              return;
            }
            seenIndexes.add(uniqueKey);
            await setOperation(
              dbConfig,
              commonDoc.ref
                .collection(SUBCOLLECTIONS.CommonFeedObjectUserUniqueIndex)
                .doc(uniqueKey),
              {
                id: userStatus.id,
              }
            );
          })
        );
      })
    );
  });
};

(async () => await migration())();
