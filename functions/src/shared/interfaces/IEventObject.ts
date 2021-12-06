export interface IEventObject {
    data: (eventObj: string) => any;
    email?: (notifyData: any) => any;
    notification?: (notifyData: any) => any;
}
