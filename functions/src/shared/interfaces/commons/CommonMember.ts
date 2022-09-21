import { firestore } from 'firebase-admin';
import { AllowedActions, AllowedProposals, CirclesMap } from '../governance/Circles';
import { Reputation } from '../governance/Reputation';

export interface CommonMember {
    readonly id: string;
    readonly userId: string;
    joinedAt: firestore.Timestamp;
    circles: CirclesMap
    allowedActions: AllowedActions,
    allowedProposals: AllowedProposals
    tokenBalance: number;
    reputation: Partial<Reputation>
}
