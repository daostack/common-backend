import { IDynamicTemplateArgs } from "../ISendTemplatedEmailData";

export interface EmailDefinition {
  data: (objectId: string, userId?: string) => any;
  email: (eventToEmailDefinitions: any) => Promise<IDynamicTemplateArgs[]>;
}
