import { RequestToJoinState } from '../../types/RequestToJoinState';
import { FUNDING_REQUEST_STATE } from '../../enums/FUNDING_REQUEST_STATE';
import { PROPOSAL_FUNDING_STATE } from '../../enums/PROPOSAL_FUNDING_STATE'
import { FUNDING_ALLOCATION_STATUS } from '../../enums/FUNDING_ALLOCATION_STATUS';
import { PAYMENT_STATUSES } from '../../../shared/enums/PAYMENT_STATUSES';
import { PROPOSAL_TYPES } from '../../enums/PROPOSAL_TYPES';

export interface IGetProposalsOptions {
    state?: RequestToJoinState | RequestToJoinState[] | FUNDING_REQUEST_STATE | FUNDING_REQUEST_STATE[];
    paymentState?: PAYMENT_STATUSES;
    type?: PROPOSAL_TYPES;
    proposerId?: string;
    commonId?: string;

    /**
     * Get the proposals for the ids. If the ID is not found no error will be thrown!
     */
    ids?: string[];

    fundingState?: PROPOSAL_FUNDING_STATE;
    fundingProcessStage?: FUNDING_ALLOCATION_STATUS;

    /**
     * Get the last {number} of elements sorted
     * by createdAt date
     */
    last?: number;

    /**
     * Get the first {number} of elements sorted
     * by createdAt date
     */
    first?: number;

    /**
     * If sorting skip {number} elements
     */
    after?: number;
}
