import { CommonFeedObject } from "../../shared/interfaces/commons/CommonFeedObject";
import { commonsDb } from "../db/common";
import { isDefined } from "../../util/isDefined";
import { commonFeedDb } from "../db/commonFeed";

export const getPinnedFeedItems = async ({ commonId }:
    { commonId: string }): Promise<{
        data: { pinnedFeedItems: CommonFeedObject[] };
    }> => {
    const common = await commonsDb.get(commonId, true);

    const commonPinnedItemsIds = common.pinnedFeedItems || [];

    const pinnedFeedItems = await Promise.all(commonPinnedItemsIds.map(async item => await commonFeedDb.getByObjectId(item.feedObjectId, common.id, false)));

    return {
        data: {
            pinnedFeedItems: pinnedFeedItems.filter(isDefined) || []
        },
    }
}
