import { firestore } from 'firebase-admin';
import { Reputation } from '../governance/Reputation';

export interface CommonMember {
    readonly userId: string;
    joinedAt: firestore.Timestamp;
    circles: {
        [key in string]: true
    };
    tokenBalance: number;
    reputation: Partial<Reputation>
}
