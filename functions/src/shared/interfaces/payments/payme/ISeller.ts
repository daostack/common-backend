import { IBaseEntity } from '../../IBaseEntity';

export interface ISeller extends IBaseEntity {
    userId: string,
    paymeSellerId: string,
    status: string,
    lastError: string,
    secret: string,
    publicKey: string
}
