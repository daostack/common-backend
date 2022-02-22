import { CONTRIBUTIONS } from '../enums/CONTRIBUTIONS';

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
    contributionType: CONTRIBUTIONS;
  
    /**
     * Allow users to join common with zero contribution
     */
    zeroContribution: boolean;
  
    /**
     * Will this common appear in the search results page
     */
    searchable: boolean;
  
}
