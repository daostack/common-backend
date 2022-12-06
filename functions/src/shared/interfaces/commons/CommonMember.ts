import { Timestamp } from 'firebase-admin/firestore';
export interface CommonMember {
    readonly id: string;
    readonly userId: string;
    joinedAt: Timestamp;
    circleIds: string[]
}
