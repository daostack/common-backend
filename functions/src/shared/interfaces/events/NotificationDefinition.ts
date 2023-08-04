import { Notification } from "firebase-admin/messaging";

export interface NotificationDefinition {
  data: (objectId: string) => Promise<any>;
  notification: (content: any) => Promise<any>;
  fcmNotification: (content: any) => Promise<Notification> | Notification;
  userFilter: (notificationData: any) => string[] | Promise<string[]>;
}
