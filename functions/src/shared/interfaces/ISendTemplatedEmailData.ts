import { EMAIL_TEMPLATE_IDS } from '../enums/EMAIL_TEMPLATES';

export interface IDynamicTemplateArgs {
  dest?: string | string[];
  from?: string;
  bcc?: string[];
  dynamicTemplateData?: { [key: string]: any };
  templateId: EMAIL_TEMPLATE_IDS;
  templateName: string;
  cbFunction?: (phase: string, emailPayload: any) => any;
}

