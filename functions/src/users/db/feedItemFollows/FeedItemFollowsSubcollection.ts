import { COLLECTIONS, SUBCOLLECTIONS } from "../../../shared/enums";
import {
  FeedItemFollow,
  FeedItemFollowIndex,
} from "../../../shared/interfaces";
import { db } from "../../../settings";

export const FeedItemFollowsSubcollection = (userId: string) =>
  db
    .collection(COLLECTIONS.Users)
    .doc(userId)
    .collection(SUBCOLLECTIONS.FeedItemFollows)
    .withConverter<FeedItemFollow>({
      fromFirestore(
        snapshot: FirebaseFirestore.QueryDocumentSnapshot<FeedItemFollow>
      ): FeedItemFollow {
        return snapshot.data();
      },

      toFirestore(object): FirebaseFirestore.DocumentData {
        return object;
      },
    });

export const FeedItemFollowsIndexSubcollection = (userId: string) =>
  db
    .collection(COLLECTIONS.Users)
    .doc(userId)
    .collection(SUBCOLLECTIONS.FeedItemFollowsIndex)
    .withConverter<FeedItemFollowIndex>({
      fromFirestore(
        snapshot: FirebaseFirestore.QueryDocumentSnapshot<FeedItemFollowIndex>
      ): FeedItemFollowIndex {
        return snapshot.data();
      },

      toFirestore(object): FirebaseFirestore.DocumentData {
        return object;
      },
    });
