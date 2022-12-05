import { Timestamp } from 'firebase-admin/firestore';
import { AllowedActions, AllowedProposals, CirclesMap } from '../governance/Circles';

export interface CommonMember {
    readonly id: string;
    readonly userId: string;
    joinedAt: Timestamp;
    circles: CirclesMap
    allowedActions: AllowedActions,
    allowedProposals: AllowedProposals
}
