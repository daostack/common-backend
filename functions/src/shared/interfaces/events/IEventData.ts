export interface IEventData {
    eventObject: (eventObjId: string) => Promise<any>;
    notifyUserFilter: (eventObj: any) => string[] | Promise<string[]>;
}
