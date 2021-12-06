import { IBaseEntity } from './IBaseEntity';

export interface ICircleBalanceBase extends IBaseEntity {
    id: string;
    account: string;
    available: [];
    unsettled: [];    
}
