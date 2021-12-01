import { IPayoutBase } from './IPayoutBase';
import { PayoutStatus } from '../types/PayoutStatus';

export interface IExecutedPayout extends IPayoutBase {
    executed: true;
  
    /**
     * This is the id of the payout on circle side. Cam
     * be useful for updating payout status
     */
    circlePayoutId: string;
  
    /**
     * The current status of the payout
     */
    status: PayoutStatus;
}
