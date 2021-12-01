import { VoteOutcome } from '../types/VoteOutcome';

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
    voteOutcome: VoteOutcome;
}
