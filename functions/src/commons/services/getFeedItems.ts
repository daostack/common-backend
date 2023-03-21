import { Timestamp } from "firebase-admin/firestore";
import { CommonFeedObject } from "../../shared/interfaces/commons/CommonFeedObject";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";

export const getFeedItems = async ({ commonId, startAfter, limit = 10 }: 
    { commonId: string, startAfter?: Timestamp, limit?: number }): Promise<{
    data: CommonFeedObject[];
    firstDocTimestamp: Timestamp | null;
    lastDocTimestamp: Timestamp | null;
    hasMore: boolean;
}> => {
    let query = CommonFeedSubcollection(commonId).orderBy(
        "updatedAt",
        "desc",
    );

    if (startAfter) {
        query = query.startAfter(startAfter);
    }

    const feedItems = (await query.limit(limit).get()).docs.map(item => item.data())

    const firstDocTimestamp = feedItems[0]?.updatedAt || null;
    const lastDocTimestamp =
        feedItems[feedItems.length - 1]?.updatedAt || null;


    return {
        data: feedItems,
        firstDocTimestamp,
        lastDocTimestamp,
        hasMore: feedItems.length === limit,
    }
}
