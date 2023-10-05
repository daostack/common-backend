import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import {
  FeedItemFollowsIndexSubcollection,
  FeedItemFollowsSubcollection,
} from "../users/db/feedItemFollows/FeedItemFollowsSubcollection";
import {
  InboxItemsIndexSubcollection,
  InboxItemsSubcollection,
} from "../users/db/inbox/InboxCollection";

export const resetDb = async () => {
  const bgPromises: Promise<any>[] = [
    db.recursiveDelete(db.collection(COLLECTIONS.AuditLogs)),
    db.recursiveDelete(db.collection(COLLECTIONS.DiscussionMessage)),
    db.recursiveDelete(db.collection(COLLECTIONS.Discussion)),
    db.recursiveDelete(db.collection(COLLECTIONS.Events)),
    db.recursiveDelete(db.collection(COLLECTIONS.Governance)),
    db.recursiveDelete(db.collection(COLLECTIONS.Notification)),
    db.recursiveDelete(db.collection(COLLECTIONS.Proposals)),
    db.recursiveDelete(db.collection(COLLECTIONS.Supporters)),
    db.recursiveDelete(db.collection(COLLECTIONS.Commons)),
    db.recursiveDelete(db.collection(COLLECTIONS.ChatChannel)),
  ];

  const userDocs = await db.collection(COLLECTIONS.Users).listDocuments();
  userDocs.forEach(async (userDoc) => {
    bgPromises.push(db.recursiveDelete(InboxItemsSubcollection(userDoc.id))),
      db.recursiveDelete(InboxItemsIndexSubcollection(userDoc.id)),
      db.recursiveDelete(FeedItemFollowsIndexSubcollection(userDoc.id)),
      db.recursiveDelete(FeedItemFollowsSubcollection(userDoc.id)),
      userDoc.update({
        inboxCounter: 0,
      });
  });

  await Promise.all(bgPromises);
};

resetDb()
  .then(() => {
    console.log("Done");
  })
  .catch((error) => {
    console.log(error);
  });
