import { SELLER_STATUSES } from '../../../enums/SELLER_STATUSES';
import { BaseEntity } from '../../BaseEntity';

export interface ISeller extends BaseEntity {
    userId: string,
    paymeSellerId: string,
    status: SELLER_STATUSES,
    warningCounter: number,
    lastError: string,
}
