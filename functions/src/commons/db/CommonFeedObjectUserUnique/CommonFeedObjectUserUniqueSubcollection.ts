import { COLLECTIONS, SUBCOLLECTIONS } from "../../../shared/enums";
import {
  CommonFeedObjectUserUnique,
  CommonFeedObjectUserUniqueIndex,
} from "../../../shared/interfaces";
import { db } from "../../../settings";

export const CommonFeedObjectUserUniqueSubcollection = (commonId: string) =>
  db
    .collection(COLLECTIONS.Commons)
    .doc(commonId)
    .collection(SUBCOLLECTIONS.CommonFeedObjectUserUnique)
    .withConverter<CommonFeedObjectUserUnique>({
      fromFirestore(
        snapshot: FirebaseFirestore.QueryDocumentSnapshot<CommonFeedObjectUserUnique>
      ): CommonFeedObjectUserUnique {
        return snapshot.data();
      },

      toFirestore(object): FirebaseFirestore.DocumentData {
        return object;
      },
    });

export const CommonFeedObjectUserUniqueIndexSubcollection = (
  commonId: string
) =>
  db
    .collection(COLLECTIONS.Commons)
    .doc(commonId)
    .collection(SUBCOLLECTIONS.CommonFeedObjectUserUniqueIndex)
    .withConverter<CommonFeedObjectUserUniqueIndex>({
      fromFirestore(
        snapshot: FirebaseFirestore.QueryDocumentSnapshot<CommonFeedObjectUserUniqueIndex>
      ): CommonFeedObjectUserUniqueIndex {
        return snapshot.data();
      },

      toFirestore(object): FirebaseFirestore.DocumentData {
        return object;
      },
    });
