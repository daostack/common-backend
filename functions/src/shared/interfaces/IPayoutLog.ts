import { IBaseEntity } from './IBaseEntity';

export interface IPayoutLog extends IBaseEntity {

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
