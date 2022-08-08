import { BaseEntity } from '../../BaseEntity';

export interface ISeller extends BaseEntity {
    userId: string,
    paymeSellerId: string,
    status: string,
    warningCounter: number,
    lastError: string,
}
