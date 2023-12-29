import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { CommonMember } from "../shared/interfaces";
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
          commonDoc.ref.collection(SUBCOLLECTIONS.MembersIndex)
        );
        await Promise.all(
          existingIndexes.docs.map(async (doc) => {
            await deleteOperation(dbConfig, doc.ref);
          })
        );

        const existingMembers = await whereOperation(
          dbConfig,
          commonDoc.ref.collection(SUBCOLLECTIONS.Members)
        );

        const seenIndexes = new Set<string>();
        await Promise.all(
          existingMembers.docs.map(async (memberDoc) => {
            const commonMember = memberDoc.data() as CommonMember;
            const uniqueKey = commonMember.userId;
            if (seenIndexes.has(uniqueKey)) {
              console.log(
                `Deleting duplicate member ${commonMember.userId} for common ${commonDoc.id}`
              );
              await deleteOperation(dbConfig, memberDoc.ref);
              return;
            }
            seenIndexes.add(uniqueKey);
            await setOperation(
              dbConfig,
              commonDoc.ref
                .collection(SUBCOLLECTIONS.MembersIndex)
                .doc(uniqueKey),
              {
                id: commonMember.id,
              }
            );
          })
        );
      })
    );
  });
};

(async () => await migration())();
