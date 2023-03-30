import { Timestamp } from 'firebase-admin/firestore';
import { BaseEntity } from '../BaseEntity';
import { FeedObjectTypes } from '../commons/CommonFeedObject';

export interface FeedItemFollow extends BaseEntity {
    type: FeedObjectTypes;
    feedItemId: string;
    userId: string;
    emailSubscribed: boolean;
    pushSubscribed: boolean;
    commonId: string;
    lastSeen: Timestamp;
    count: number;
    lastActivity: Timestamp;
}
