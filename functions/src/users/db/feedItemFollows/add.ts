import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';
import { BaseEntity } from '../../../shared/interfaces';
import { FeedItemFollowsSubcollection } from './FeedItemFollowsSubcollection';
import { FeedItemFollow } from '../../../shared/interfaces/user/FeedItemFollow';

export const add = async (feedItemFollowData: Omit<FeedItemFollow, keyof BaseEntity | 'userId' | 'count' | 'lastSeen' | 'lastActivity'>, userId: string) => {
    if (!userId) return undefined

    const feedItemFollowDocs = (await FeedItemFollowsSubcollection(userId)
        .where('feedItemId', '==', feedItemFollowData.feedItemId)
        .get()).docs || [];

    if (feedItemFollowDocs.length > 0) {
        const feedItemFollow: FeedItemFollow = feedItemFollowDocs[0].data();
        return feedItemFollow;
    }

    const id = v4();
    const feedItemFollow: FeedItemFollow = {
        ...feedItemFollowData,
        userId,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        id,
        count: 0,
        lastSeen: Timestamp.now(),
        lastActivity: Timestamp.now(),
    };

    await FeedItemFollowsSubcollection(userId).doc(id).set(feedItemFollow);

    return feedItemFollow;
};

