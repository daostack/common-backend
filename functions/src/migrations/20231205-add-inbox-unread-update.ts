import { Timestamp } from "firebase-admin/firestore";
import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import {
  ChatChannel,
  ChatChannelUserStatus,
  FeedItemFollow,
  InboxItem,
} from "../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  deleteOperation,
  getOperation,
  runManagerTransaction,
  updateOperation,
  whereOperation,
} from "../util";
import { commonFeedObjectUserUniqueDb } from "../commons/db/CommonFeedObjectUserUnique";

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
              const chatChannelUserStatus = (
                await whereOperation(
                  dbConfig,
                  db
                    .collectionGroup(SUBCOLLECTIONS.ChatChannelUserUnique)
                    .where("chatChannelId", "==", inboxItem.itemId)
                    .where("userId", "==", userDoc.id)
                )
              ).docs[0]?.data() as ChatChannelUserStatus | undefined;

              const channel = (
                await getOperation(
                  dbConfig,
                  db.collection(COLLECTIONS.ChatChannel).doc(inboxItem.itemId)
                )
              ).data() as ChatChannel | undefined;
              const unread =
                !!channel &&
                channel.messageCount > 0 &&
                (!chatChannelUserStatus ||
                  chatChannelUserStatus.notSeenCount > 0 ||
                  !chatChannelUserStatus.seen);

              if (unread !== inboxItem.unread) {
                console.log(
                  "Updating inbox item",
                  inboxDoc.id,
                  "for user",
                  userDoc.id,
                  "unread",
                  unread,
                  "updatedAt",
                  Timestamp.now(),
                  "itemUpdatedAt",
                  inboxItem.updatedAt
                );

                await updateOperation(dbConfig, inboxDoc.ref, {
                  unread,
                  updatedAt: Timestamp.now(),
                  itemUpdatedAt: inboxItem.updatedAt,
                });
              }
            } else if (inboxItem.type === "FeedItemFollow") {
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
              const feedObjectUserUnique =
                await commonFeedObjectUserUniqueDb.get(
                  follow.feedItemId,
                  userDoc.id,
                  follow.commonId,
                  false,
                  dbConfig
                );
              const unread =
                !feedObjectUserUnique ||
                feedObjectUserUnique.count > 0 ||
                !feedObjectUserUnique.seen;

              if (unread !== inboxItem.unread) {
                console.log(
                  "Updating inbox item",
                  inboxDoc.id,
                  "for user",
                  userDoc.id,
                  "unread",
                  unread,
                  "updatedAt",
                  Timestamp.now(),
                  "itemUpdatedAt",
                  inboxItem.updatedAt
                );

                await updateOperation(dbConfig, inboxDoc.ref, {
                  unread,
                  updatedAt: Timestamp.now(),
                  itemUpdatedAt: inboxItem.updatedAt,
                });
              }
            }
          })
        );
      })
    );
  });
};

(async () => await migration())();
