import { EMAIL_TEMPLATE_IDS } from '../enums/EMAIL_TEMPLATES';

export interface IDynamicTemplateArgs {
  dest: string;
  from?: string;
  bcc?: string[];
  dynamicTemplateData?: { [key: string]: any };
  templateId: EMAIL_TEMPLATE_IDS;
  templateName: string;
  cbFunction?: (phase: string, emailPayload: any) => any;
}

// payoutlog - add function that will be called: A. before trying to send B. after success C. after failure
// function must accept the full payload, plus 3 types of ENUMS for the 3 scenarios

