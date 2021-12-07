import { IBaseEntity } from './IBaseEntity';
import { IPayoutDestination } from './IPayoutDestination';
import { IPayoutSecurity } from './IPayoutSecurity';
import { PayoutType } from '../../shared/types/PayoutType';

export interface IPayoutBase extends IBaseEntity {
  /**
   * Whether the payout was created for proposal, or
   * is independent of that
   */
  type: PayoutType;

  /**
   * The destination of the payment
   */
  destination: IPayoutDestination;

  /**
   * The amount of the payout in US dollar cents
   */
  amount: number;

  security: IPayoutSecurity[];

  /**
   * Whether the payout has been send to circle for execution
   */
  executed: boolean;

  /**
   * Whether the payout has been voided
   */
  voided: boolean;
}
