import { VOTE_OUTCOME } from '../enums/VOTE_OUTCOME';

export interface IProposalVote {
    /**
     * The identifier of the vote in the votes
     * collection
     */
    voteId: string;
  
    /**
     * The id of the user, who voted
     */
    voterId: string;
  
    /**
     * The outcome of the vote
     */
    voteOutcome: VOTE_OUTCOME;
}
