import { BaseEntity } from './BaseEntity';

export interface IPayoutLog extends BaseEntity {

    /**
    * The id of the proposal, from witch the payout log was created for
    */
    proposalId: string;

    /**
     * The description of the current log
     */
    description: string;

    /**
     * additional data for this log
     */
    data: object;

}
