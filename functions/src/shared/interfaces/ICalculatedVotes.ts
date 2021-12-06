import { VoteOutcome } from '../types/VoteOutcome';

export interface ICalculatedVotes {
    votesFor: number;
    votesAgainst: number;

    outcome: VoteOutcome;
}
