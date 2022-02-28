import { VOTE_OUTCOME } from '../enums/VOTE_OUTCOME';

export interface ICalculatedVotes {
    votesFor: number;
    votesAgainst: number;
    votesAbstained: number;

    outcome: VOTE_OUTCOME;
}
