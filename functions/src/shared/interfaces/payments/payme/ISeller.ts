import { BaseEntity } from '../../BaseEntity';
import { IBankAccountDetails } from '../bankAccountDetails/IBankAccountDetails';

export interface ISeller extends BaseEntity {
    userId: string,
    bankAccountDetails: IBankAccountDetails,
    paymeSellerId: string,
    status: string,
    warningCounter: number,
    lastError: string,
}
