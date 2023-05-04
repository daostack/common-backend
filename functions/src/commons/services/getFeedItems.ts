import { Timestamp, FieldPath } from "firebase-admin/firestore";
import { CommonFeedObject } from "../../shared/interfaces/commons/CommonFeedObject";
import { CommonFeedSubcollection } from "../db/commonFeed/CommonFeedSubcollection";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { isNil } from "lodash";
import { commonsDb } from "../db/common";
import { CommonError } from "../../util/errors";
import { db } from "../../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums/COLLECTIONS";

export const getFeedItems = async ({ commonId, startAfter, limit = 10, userId = '', includeSubCommonsFeedItems }:
    { commonId: string, startAfter?: Timestamp, limit?: number, userId?: string, includeSubCommonsFeedItems: boolean }): Promise<{
        data: {
            feedItems: CommonFeedObject[],
        };
        firstDocTimestamp: Timestamp | null;
        lastDocTimestamp: Timestamp | null;
        hasMore: boolean;
    }> => {

    if (includeSubCommonsFeedItems && isNil(userId)) {
        throw new CommonError("User must authenticate when including sub commons feed items")
    }

    let directSubcommonsIds: string[] = []
    let query;

    if (includeSubCommonsFeedItems) {
        directSubcommonsIds = (await db
            .collectionGroup(COLLECTIONS.Commons)
            .where("directParent.commonId", "==", commonId)
            .get()).docs.map(doc => doc.id);
    }

    query = includeSubCommonsFeedItems ?
        db.collectionGroup(SUBCOLLECTIONS.CommonFeed)
            .where(FieldPath.documentId(), "in", [...directSubcommonsIds, commonId].map(id => `${COLLECTIONS.Commons}/${id}/${SUBCOLLECTIONS.CommonFeed}`))
        : CommonFeedSubcollection(commonId)

    query.orderBy(
        "updatedAt",
        "desc",
    );

    if (startAfter) {
        query = query.startAfter(startAfter);
    }


    const feedItems = (await query.limit(limit).get()).docs.map(item => {
        const commonId = item.ref.parent.parent?.id as string;
        const data = item.data() as CommonFeedObject;
        return { ...data, commonId };
    });

    const filteredFeedItems = feedItems.filter(async item => {
        const common = await commonsDb.get(item.commonId, true);
        const commonMember = await CommonMembersSubcollectionDb.get({ commonId: item.commonId, userId }, false);

        if (common?.pinnedFeedItems && common.pinnedFeedItems.some(pinnedItem => pinnedItem.feedObjectId === item.id)) return false
        if (!isNil(commonMember?.circleIds)) {
            if (item.circleVisibility.length === 0) {
                return true;
            } else {
                return item.circleVisibility.some((circleId: string) => commonMember?.circleIds.includes(circleId));
            }
        } else {
            if (item.circleVisibility.length === 0) {
                return true;
            }
        }
    })

    const firstDocTimestamp = feedItems[0]?.updatedAt || null;
    const lastDocTimestamp =
        feedItems[feedItems.length - 1]?.updatedAt || null;


    return {
        data: {
            feedItems: filteredFeedItems,
        },
        firstDocTimestamp,
        lastDocTimestamp,
        hasMore: feedItems.length === limit,
    }
}
