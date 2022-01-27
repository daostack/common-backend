import {EMAIL_TEMPLATES, EMAIL_TEMPLATE_IDS} from '../enums/EMAIL_TEMPLATES';

export interface ISendTemplatedEmailData {
  templateKey: keyof typeof EMAIL_TEMPLATES;
  emailStubs?: any;
  subjectStubs?: any;
  to: string | string[];
  from?: string;
  bcc?: string;
}
export interface IDynamicTemplateArgs {
  dest: string;
  from?: string;
  bcc?: string | null;
  dynamicTemplateData?: {[key: string]: any};
  templateId: EMAIL_TEMPLATE_IDS;
  templateName: string;
}
