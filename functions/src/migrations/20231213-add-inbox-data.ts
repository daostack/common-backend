import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { FeedItemFollow, InboxItem } from "../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  deleteOperation,
  getOperation,
  runManagerTransaction,
  updateOperation,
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
        const existingInboxItems = await whereOperation(
          dbConfig,
          userDoc.ref.collection(SUBCOLLECTIONS.Inbox)
        );
        await Promise.all(
          existingInboxItems.docs.map(async (inboxDoc) => {
            const inboxItem = inboxDoc.data() as InboxItem;
            if (inboxItem.type !== "FeedItemFollow") {
              return;
            }
            const followDoc = await getOperation(
              dbConfig,
              userDoc.ref
                .collection(SUBCOLLECTIONS.FeedItemFollows)
                .doc(inboxItem.itemId)
            );
            if (!followDoc.exists) {
              console.log(
                `Deleting inbox item ${inboxDoc.id} for user ${userDoc.id}`
              );
              await deleteOperation(dbConfig, inboxDoc.ref);
              return;
            }
            const follow = followDoc.data() as FeedItemFollow;
            await updateOperation(dbConfig, inboxDoc.ref, {
              commonId: follow.commonId,
            });
          })
        );
      })
    );
  });
};

(async () => await migration())();
