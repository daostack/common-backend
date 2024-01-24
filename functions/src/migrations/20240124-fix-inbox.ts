import { commonFeedDb } from "../commons/db/commonFeed";
import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { InboxItem } from "../shared/interfaces";
import { extractFeedItemDataForInbox } from "../users/business/feedItemInbox";
import { feedItemFollowsDb } from "../users/db/feedItemFollows";
import { inboxItemDb } from "../users/db/inbox";
import { InboxItemsSubcollection } from "../users/db/inbox/InboxCollection";
import { getUniqueIndexId } from "../users/db/inbox/constraints";
import {
  DbOperationConfig,
  DbOperationType,
  deleteOperation,
  runManagerTransaction,
  setOperation,
  updateOperation,
  whereOperation,
} from "../util";

const migration = async () => {
  const userDocs = await whereOperation(
    { type: DbOperationType.NonAtomic },
    db.collection(COLLECTIONS.Users)
  ).then((snapshot) => snapshot.docs);

  await Promise.all(
    userDocs.map(async (userDoc) => {
      let existingInboxItems = await whereOperation(
        { type: DbOperationType.NonAtomic },
        InboxItemsSubcollection(userDoc.id)
      );

      await Promise.all(
        existingInboxItems.docs.map(async (inboxDoc) => {
          const inboxItem = inboxDoc.data() as InboxItem;
          if (inboxItem.type === "FeedItemFollow") {
            const follow = await feedItemFollowsDb.getByObjectId(
              inboxItem.itemId,
              userDoc.id,
              false
            );
            if (!follow) {
              return;
            }
            const feedItem = await commonFeedDb.unsafe_getByObjectId(
              follow.feedItemId,
              follow.commonId,
              false
            );
            if (!feedItem) {
              return;
            }
            try {
              await updateOperation(
                { type: DbOperationType.NonAtomic },
                userDoc.ref.collection(SUBCOLLECTIONS.Inbox).doc(inboxDoc.id),
                extractFeedItemDataForInbox(feedItem)
              );
            } catch (error) {
              await runManagerTransaction(async (manager) => {
                const dbConfig: DbOperationConfig = {
                  type: DbOperationType.TransactionManager,
                  manager,
                };
                await inboxItemDb.deleteByDocument(inboxDoc, dbConfig);
              });
            }
          }
        })
      );
    })
  );

  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      type: DbOperationType.TransactionManager,
      manager,
    };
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
