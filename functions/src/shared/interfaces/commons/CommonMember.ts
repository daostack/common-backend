import { firestore } from 'firebase-admin';
import { ACTIONS } from '../../enums/governance/ACTIONS';
import { PROPOSALS } from '../../enums/governance/PROPOSALS';
import { Reputation } from '../governance/Reputation';

export interface CommonMember {
    readonly userId: string;
    joinedAt: firestore.Timestamp;
    circles: {
        [key in string]: true
    };
    allowedActions: {
        [key in ACTIONS]?: true
    },
    allowedProposals: {
        [key in PROPOSALS]?: true
    }
    tokenBalance: number;
    reputation: Partial<Reputation>
}
