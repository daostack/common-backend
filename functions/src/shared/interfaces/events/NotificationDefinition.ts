export interface NotificationDefinition {
  data: (objectId: string) => Promise<any>;
  notification: (content: any) => Promise<any>;
  userFilter: (notificationData: any) => string[] | Promise<string[]>;
}
