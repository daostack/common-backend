import { canAddFeedItemToInbox } from "../commons/business/canAddFeedItemToInbox";
import { commonFeedDb } from "../commons/db/commonFeed";
import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { FeedItemFollow, InboxItem } from "../shared/interfaces";
import { extractFeedItemDataForInbox } from "../users/business/feedItemInbox";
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
            if (inboxItem.type === "ChatChannel") {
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
            const feedObject = await commonFeedDb.getByObjectId(
              follow.feedItemId,
              follow.commonId,
              false,
              dbConfig
            );
            if (!feedObject) {
              console.log(
                `Deleting follow and inbox item ${inboxDoc.id} for user ${userDoc.id}`
              );
              await deleteOperation(dbConfig, inboxDoc.ref);
              await deleteOperation(dbConfig, followDoc.ref);
              return;
            }
            if (canAddFeedItemToInbox(feedObject)) {
              await updateOperation(
                dbConfig,
                inboxDoc.ref,
                extractFeedItemDataForInbox(feedObject)
              );
            } else {
              console.log(
                `Deleting inbox item ${inboxDoc.id} for user ${userDoc.id}`
              );
              await deleteOperation(dbConfig, inboxDoc.ref);
            }
          })
        );
      })
    );
  });
};

(async () => await migration())();
