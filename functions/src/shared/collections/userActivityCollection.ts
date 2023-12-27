import { db } from "../../settings";
import { COLLECTIONS } from "../enums";
import { UserActivity } from "../interfaces";

export const userActivityCollection = db
  .collection(COLLECTIONS.UsersActivity)
  .withConverter<UserActivity>({
    fromFirestore(
      snapshot: FirebaseFirestore.QueryDocumentSnapshot
    ): UserActivity {
      return snapshot.data() as UserActivity;
    },

    toFirestore(object): FirebaseFirestore.DocumentData {
      return object;
    },
  });
