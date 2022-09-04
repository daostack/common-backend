import { firestore } from "firebase-admin";

export interface INotificationModel {
    userFilter: string[];
    createdAt: firestore.Timestamp;
    eventObjectId: string;
    eventType: string;
    eventId: string;
    seen: string[];
}
