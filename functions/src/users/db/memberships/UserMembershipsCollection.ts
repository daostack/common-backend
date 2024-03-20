import { db } from "../../../settings";
import { COLLECTIONS } from "../../../shared/enums";
import { UserMemberships } from "../../../shared/interfaces";

export const UserMembershipsCollection = db
  .collection(COLLECTIONS.UserMemberships)
  .withConverter<UserMemberships>({
    fromFirestore(
      snapshot: FirebaseFirestore.QueryDocumentSnapshot
    ): UserMemberships {
      return snapshot.data() as UserMemberships;
    },
    toFirestore(object): FirebaseFirestore.DocumentData {
      return object;
    },
  });
