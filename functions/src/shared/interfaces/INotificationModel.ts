import { Timestamp } from 'firebase-admin/firestore';

export interface INotificationModel {
    userFilter: string[];
    createdAt: Timestamp;
    eventObjectId: string;
    eventType: string;
    eventId: string;
    seen: string[];
}
