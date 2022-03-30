import { IProposalLink } from './IProposalLink';

export interface IProposalDescription {
    /**
     * The proposal description
     */
    description: string;
  
    /**
     * Array of all links, backing up the proposal
     */
    links: IProposalLink[];
}
