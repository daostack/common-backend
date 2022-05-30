import { IBaseEntity } from '../../IBaseEntity';

export interface ISeller extends IBaseEntity {
    userId: string,
    paymeSellerId: string,
    status: string,
    warningCounter: number,
    lastError: string,
}
