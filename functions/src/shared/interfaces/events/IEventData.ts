/* eslint-disable @typescript-eslint/no-explicit-any */
export interface IEventData {
    eventObject: (eventObjId: string) => Promise<any>;
    notifyUserFilter: (eventObj: any) => string[] | Promise<string[]>;
}
