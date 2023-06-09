import { IDynamicTemplateArgs } from "../ISendTemplatedEmailData";

export interface IEventObject {
  data: (eventObj: string) => any;
  email?: (
    notifyData: any
  ) => IDynamicTemplateArgs[] | Promise<IDynamicTemplateArgs[]>;
  notification?: (notifyData: any) => any;
}
