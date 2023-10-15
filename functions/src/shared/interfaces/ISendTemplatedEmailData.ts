import { EMAIL_TEMPLATE_IDS } from "../enums";
import { User } from "./user";

export type EmailTemplateDestination =
  | {
      type: "users";
      users: User[];
    }
  | {
      type: "emails";
      emails: string[];
    };

export interface IDynamicTemplateArgs {
  dest: EmailTemplateDestination;
  from?: string;
  bcc?: EmailTemplateDestination;
  dynamicTemplateData?: Record<string, unknown>;
  templateId: EMAIL_TEMPLATE_IDS;
}
