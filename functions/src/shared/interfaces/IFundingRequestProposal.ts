import { IBaseProposal } from './IBaseProposal';
import { IProposalDescription } from './IProposalDescription';
import { IProposalImage } from './IProposalImage';
import { IProposalFile } from './IProposalFile';
import { IDocInfo } from './payments/IDocInfo';

import { FundingRequestState } from '../types/FundingRequestState';
import { ProposalFundingState } from '../types/ProposalFundingState';

/**
 * The extended version of the proposal including
 * the fields for funding requests
 */
 export interface IFundingRequestProposal extends IBaseProposal {
    type: 'fundingRequest';
  
    state: FundingRequestState;
  
    /**
     * The state of the funding (payout) of the proposal
     *
     * notRelevant - If the proposal is not a funding one
     * notAvailable - The funding proposal is still in voting or was rejected
     * available - The funding proposal was approved, but the payout has yet to be executed
     * funded - The funding proposal was approved and payout for it was made. The link for that
     *          is on the payout side
     */
    fundingState: ProposalFundingState;
  
    /**
     * Object with some description of the proposal
     */
    description: IProposalDescription | {
      /**
       * The proposal in short
       */
      title: string;
  
      /**
       * Collection of images supporting the request
       */
      images: IProposalImage[];
  
      /**
       * Collection of files supporting the request
       */
      files: IProposalFile[];
    };
  
  
    fundingRequest: {
      /**
       * The amount (in US cents) that was requested
       */
      amount: number;
  
      /**
       * Whether the funds have been send
       * to the requested
       */
      funded: boolean;
    };

    /**
     * List of data about uploaded legal documents (which are linked to the proposal)
     */
     payoutDocs: IDocInfo[];

     /**
      * Optional user comment on payout Docs
      */
     payoutDocsComment?: string
}
