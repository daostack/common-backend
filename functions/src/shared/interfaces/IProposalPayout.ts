import { IExecutablePayout } from './IExecutablePayout';

export type IProposalPayout = IExecutablePayout & {
    type: 'proposal';
  
    /**
     * The IDs of the proposals, for witch the payout
     * is made
     */
    proposalIds: string[];
}
