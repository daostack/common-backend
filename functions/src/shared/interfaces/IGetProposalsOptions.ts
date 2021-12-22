import { RequestToJoinState } from '../types/RequestToJoinState';
import { FundingRequestState } from '../types/FundingRequestState';
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { ProposalType } from '../types/ProposalType';
import { ProposalFundingState } from '../types/ProposalFundingState';

export interface IGetProposalsOptions {
    state?: RequestToJoinState | RequestToJoinState[] | FundingRequestState | FundingRequestState[];
    paymentState?: PAYMENT_STATUSES;
    type?: ProposalType;
    proposerId?: string;
    commonId?: string;
  
    /**
     * Get the proposals for the ids. If the ID is not found no error will be thrown!
     */
    ids?: string[];
  
    fundingState?: ProposalFundingState;
  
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
