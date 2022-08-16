import { firestore } from 'firebase-admin';
import { AllowedActions, AllowedProposals } from '../governance/Circles';
import { Reputation } from '../governance/Reputation';

export interface CommonMember {
    readonly id: string;
    readonly userId: string;
    joinedAt: firestore.Timestamp;
    circles: number
    circlesIds: string[]
    allowedActions: AllowedActions,
    allowedProposals: AllowedProposals
    tokenBalance: number;
    reputation: Partial<Reputation>
}
