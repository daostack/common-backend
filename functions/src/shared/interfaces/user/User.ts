import { BaseEntity } from "../BaseEntity";
import { USER_ROLES } from "../../enums";

export interface User extends Omit<BaseEntity, "id"> {
  uid: string;

  email?: string;
  phoneNumber?: string;
  country: string;

  photoURL: string;
  intro: string;

  firstName: string;
  lastName: string;
  displayName?: string;

  deleted?: true;

  roles?: USER_ROLES[];

  inboxCounter?: number;

  fcmTokens?: string[];
  refreshToken?: string;

  pushNotificationPreference?: UserPushNotificationPreference;
  emailNotificationPreference?: UserEmailNotificationPreference;
}

export enum UserPushNotificationPreference {
  All = "all",
  None = "none",
  Important = "important",
}

export enum UserEmailNotificationPreference {
  All = "all",
  None = "none",
  Important = "important",
  AllInbox = "allInbox",
}
