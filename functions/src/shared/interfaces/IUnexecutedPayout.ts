import { IPayoutBase } from './IPayoutBase';

export interface IUnexecutedPayout extends IPayoutBase {
    executed: false;
}
