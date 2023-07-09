export interface NotificationDefinition {
  getData: (objectId: string) => Promise<any>;
  userFilter: (notificationData: any) => string[] | Promise<string[]>;
}
