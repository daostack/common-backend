import { DocumentSnapshot, QuerySnapshot } from "firebase-admin/firestore";
import { commonFeedDb } from "../commons/db/commonFeed";
import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import {
  FeedItemFollow,
  InboxItem,
  InboxItemIndex,
} from "../shared/interfaces";
import { deleteInboxDocument } from "../users/db/inbox/delete";
import {
  DbOperationConfig,
  DbOperationType,
  deleteOperation,
  getOperation,
  runManagerTransaction,
  whereOperation,
} from "../util";
import { deleteFeedItemFollowDocument } from "../users/db/feedItemFollows/delete";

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
        const existingInboxItems = (await whereOperation(
          dbConfig,
          userDoc.ref.collection(SUBCOLLECTIONS.Inbox)
        )) as QuerySnapshot<InboxItem>;
        await Promise.all(
          existingInboxItems.docs.map(async (inboxDoc) => {
            const inboxItem = inboxDoc.data();
            if (inboxItem.type === "ChatChannel") {
              return;
            }
            const followDoc = (await getOperation(
              dbConfig,
              userDoc.ref
                .collection(SUBCOLLECTIONS.FeedItemFollows)
                .doc(inboxItem.itemId)
            )) as DocumentSnapshot<FeedItemFollow>;
            const follow = followDoc.data();
            if (!follow) {
              console.log(
                `Deleting inbox item ${inboxDoc.id} for user ${userDoc.id}`
              );
              await deleteOperation(dbConfig, inboxDoc.ref);
              return;
            }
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
              await deleteInboxDocument(inboxDoc, dbConfig);
              await deleteFeedItemFollowDocument(followDoc, dbConfig);
            }
          })
        );

        const existingIndexes = await whereOperation(
          dbConfig,
          userDoc.ref.collection(SUBCOLLECTIONS.InboxIndex)
        );
        await Promise.all(
          existingIndexes.docs.map(async (indexDoc) => {
            const index = indexDoc.data() as InboxItemIndex;
            const inboxDoc = (await getOperation(
              dbConfig,
              userDoc.ref.collection(SUBCOLLECTIONS.Inbox).doc(index.id)
            )) as DocumentSnapshot<InboxItem>;
            if (!inboxDoc.exists) {
              console.log(
                `Deleting inbox index ${indexDoc.id} for user ${userDoc.id}`
              );
              await deleteOperation(dbConfig, indexDoc.ref);
            }
          })
        );
      })
    );
  });
};

(async () => await migration())();
