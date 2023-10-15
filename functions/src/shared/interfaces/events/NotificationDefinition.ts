import { BaseMessage } from "firebase-admin/messaging";

export type NotificationUserFilter = {
  push: string[];
};

export interface NotificationDefinition {
  data: (objectId: string, userId?: string) => Promise<any>;
  notification: (content: any) => Promise<any>;
  fcmMessage: (content: any) => Promise<BaseMessage> | BaseMessage;
  userFilter: (
    notificationData: any
  ) => NotificationUserFilter | Promise<NotificationUserFilter>;
}
