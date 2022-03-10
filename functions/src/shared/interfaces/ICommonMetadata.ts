import { CONTRIBUTION } from '../enums/CONTRIBUTION';

export interface ICommonMetadata {
    byline?: string;
    description?: string;
  
    /**
     * The id of the user, who created the common
     */
    founderId: string;
  
    /**
     * The minimum amount in cents, required
     * to join the common
     */
    minFeeToJoin: number;
  
    /**
     * Whether the user should be charged every
     * month, that they are member of the common,
     * or only when they join
     */
    contributionType: CONTRIBUTION;
  
    /**
     * Allow users to join common with zero contribution
     */
    zeroContribution: boolean;
  
    /**
     * Will this common appear in the search results page
     */
    searchable: boolean;
  
    /**
     * The amount (cents) donated by the common's founder upon its creating
     */
    founderContributionAmount?: number;

    /**
     * Whether the common's founder should be charged every
     * month or only once when creating a common
     */
    founderСontributionType?: CONTRIBUTION;
}
