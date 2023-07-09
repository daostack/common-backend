import { IDynamicTemplateArgs } from "../ISendTemplatedEmailData";

export interface EmailDefinitions {
  data: (eventObj: string) => any;
  email: (eventToEmailDefinitions: any) => Promise<IDynamicTemplateArgs[]>;
}
