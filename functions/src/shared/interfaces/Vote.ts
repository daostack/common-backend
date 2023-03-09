import { BaseEntity } from './BaseEntity';
import { VOTE_OUTCOME } from '../enums/VOTE_OUTCOME';

export interface Vote extends BaseEntity {
    /**
     * The id of the user who created this vote
     */
    voterId: string;

    commonId: string;

    proposalId: string;

    /**
     * The outcome of this voter of this proposal
     */
    outcome: VOTE_OUTCOME | null;
}
