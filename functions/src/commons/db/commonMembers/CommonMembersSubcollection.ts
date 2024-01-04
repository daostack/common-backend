import { COLLECTIONS, SUBCOLLECTIONS } from "../../../shared/enums";
import { CommonMember, CommonMemberIndex } from "../../../shared/interfaces";
import { db } from "../../../settings";

export const CommonMembersSubcollection = (commonId: string) =>
  db
    .collection(COLLECTIONS.Commons)
    .doc(commonId)
    .collection(SUBCOLLECTIONS.Members)
    .withConverter<CommonMember>({
      fromFirestore(
        snapshot: FirebaseFirestore.QueryDocumentSnapshot<CommonMember>
      ): CommonMember {
        return snapshot.data();
      },

      toFirestore(object): FirebaseFirestore.DocumentData {
        return object;
      },
    });

export const CommonMembersIndexSubcollection = (commonId: string) =>
  db
    .collection(COLLECTIONS.Commons)
    .doc(commonId)
    .collection(SUBCOLLECTIONS.MembersIndex)
    .withConverter<CommonMemberIndex>({
      fromFirestore(
        snapshot: FirebaseFirestore.QueryDocumentSnapshot<CommonMemberIndex>
      ): CommonMemberIndex {
        return snapshot.data();
      },

      toFirestore(object): FirebaseFirestore.DocumentData {
        return object;
      },
    });
