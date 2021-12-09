import { IBaseProposal } from './IBaseProposal';
import { IProposalDescription } from './IProposalDescription';

import { RequestToJoinState } from '../types/RequestToJoinState';
import { ProposalPaymentState } from '../types/ProposalPaymentState';
import { Contribution } from '../types/Contribution';

/**
 * The extended version of the proposal including
 * the fields for join requests
 */
 export interface IJoinRequestProposal extends IBaseProposal {
    type: 'join';
  
    state: RequestToJoinState;
  
    /**
     * Object with some description of the proposal
     */
    description: IProposalDescription;
  
    /**
     * The current state of the payment for the proposal
     *
     * notAttempted - the payment is not attempted. Maybe the proposal is not approved?
     * pending - the payment is currently pending
     * failed - the payment was not successful
     * confirmed - the payment was successful
     */
    paymentState: ProposalPaymentState;
  
    join: {
      /**
       * The IP address, from which the join request was created
       */
      ip: string;
  
      /**
       *  The amount that will be contributed
       */
      funding: number;
  
      /**
       * Whether the contribution will be monthly or one time
       */
      fundingType: Contribution;
  
      /**
       * The card that will be charged if the
       * proposal is approved
       */
      cardId: string;
  
      /**
       * Array of the payment IDs made for this proposal
       */
      payments: string[];
    };
}
