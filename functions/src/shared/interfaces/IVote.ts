import { BaseEntity } from '../interfaces/BaseEntity';
import { VOTE_OUTCOME } from '../enums/VOTE_OUTCOME';

export interface IVote extends BaseEntity {
    /**
     * The id of the user who created this vote
     */
    voterId: string;

    /**
     * The outcome of this voter of this proposal
     */
    outcome: VOTE_OUTCOME;
}
