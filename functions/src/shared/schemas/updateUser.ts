import { object, string } from "yup";
import {
  UserEmailNotificationPreference,
  UserPushNotificationPreference,
} from "../interfaces";

export const updateUserValidationSchema = object({
  userId: string().required(),

  changes: object({
    email: string().email().optional(),

    photoURL: string().url().optional(),

    firstName: string().optional(),

    lastName: string().optional(),

    displayName: string().optional(),
    
    intro: string().optional(),
    
    country: string().optional(),

    pushNotificationPreference: string()
      .oneOf(Object.values(UserPushNotificationPreference))
      .optional(),

    emailNotificationPreference: string()
      .oneOf(Object.values(UserEmailNotificationPreference))
      .optional(),
  }),
});
