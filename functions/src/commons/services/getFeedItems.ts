import { Timestamp } from "firebase-admin/firestore";
import { CommonFeedObject } from "../../shared/interfaces/commons/CommonFeedObject";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { isNil } from "lodash";
import { commonsDb } from "../db/common";
import { isDefined } from "../../util/isDefined";

export const getFeedItems = async ({ commonId, startAfter, limit = 10, userId = '' }: 
    { commonId: string, startAfter?: Timestamp, limit?: number, userId?: string }): Promise<{
    data: {
        feedItems: CommonFeedObject[],
        pinnedFeedItems: CommonFeedObject[]
    };
    firstDocTimestamp: Timestamp | null;
    lastDocTimestamp: Timestamp | null;
    hasMore: boolean;
}> => {
    let query = CommonFeedSubcollection(commonId)
    .orderBy(
        "updatedAt",
        "desc",
    );

    if (startAfter) {
        query = query.startAfter(startAfter);
    }
    
    const common = await commonsDb.get(commonId, true);
    const commonMember = await CommonMembersSubcollectionDb.get({ commonId, userId }, false);

    const feedItems = (await query.limit(limit).get()).docs.map(item => item.data())

    const filteredFeedItems = feedItems.filter(item => {
        if (common?.pinnedFeedItems && common.pinnedFeedItems.some(pinnedItem => pinnedItem.feedObjectId === item.id)) return false
        if (!isNil(commonMember?.circleIds)) {
            if (item.circleVisibility.length === 0) {
                return true;
            } else {
                return item.circleVisibility.some(circleId => commonMember?.circleIds.includes(circleId));
            }
        } else {
            if (item.circleVisibility.length === 0) {
                return true;
            }
        }
    })

    const pinnedFeedItems = common.pinnedFeedItems?.map(item => feedItems.find(feedItem => feedItem.id === item.feedObjectId)).filter(isDefined) || [];

    const firstDocTimestamp = feedItems[0]?.updatedAt || null;
    const lastDocTimestamp =
        feedItems[feedItems.length - 1]?.updatedAt || null;


    return {
        data: {
            feedItems: filteredFeedItems,
            pinnedFeedItems
        },
        firstDocTimestamp,
        lastDocTimestamp,
        hasMore: feedItems.length === limit,
    }
}
