import { BaseMessage } from "firebase-admin/messaging";

export interface NotificationDefinition {
  data: (objectId: string, userId?: string) => Promise<any>;
  notification: (content: any) => Promise<any>;
  fcmMessage: (content: any) => Promise<BaseMessage> | BaseMessage;
  userFilter: (notificationData: any) => string[] | Promise<string[]>;
}
