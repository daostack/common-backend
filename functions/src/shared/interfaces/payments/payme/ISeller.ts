import { IBaseEntity } from '../../IBaseEntity';
import { IBankAccountDetails } from '../bankAccountDetails/IBankAccountDetails';

export interface ISeller extends IBaseEntity {
    userId: string,
    bankAccountDetails: IBankAccountDetails,
    paymeSellerId: string,
    status: string,
    lastError: string,
}
