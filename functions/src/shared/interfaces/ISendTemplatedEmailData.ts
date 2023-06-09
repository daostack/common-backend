import { EMAIL_TEMPLATE_IDS } from '../enums';

export interface IDynamicTemplateArgs {
  dest: string;
  from?: string;
  bcc?: string[];
  dynamicTemplateData?: Record<string, unknown>;
  templateId: EMAIL_TEMPLATE_IDS;
}

