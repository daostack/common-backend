import { firestore } from "firebase-admin";

export type UpdatableEntity<T> = T & {
    updatedAt: firestore.Timestamp;
}
