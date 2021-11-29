import { firestore } from 'firebase-admin';

export interface ICommonMember {
    userId: string;
    joinedAt?: firestore.Timestamp;
    permission?: string;
}
