import { isNil } from "lodash";
import { EVENT_TYPES } from "../../shared/enums";
import { Common, FeedObjectTypes, IEvent } from "../../shared/interfaces";
import { commonsDb } from "../db/common";
import { commonFeedDb } from "../db/commonFeed";
import { createEvent } from "../../util";

export const onCommonDeactivated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_DEACTIVATED }
) => {
  const { objectId: commonId } = event;

  if (isNil(commonId)) return;

  const common = await commonsDb.get(commonId, false);
  if (!common) return;

  await deleteParentProjectFeedItem(common);
};

async function deleteParentProjectFeedItem(common: Common) {
  const parentCommonId = common?.directParent?.commonId;

  if (!parentCommonId) return;

  const projectFeedItem = await commonFeedDb.get(
    {
      id: common.id,
      commonId: parentCommonId,
      type: FeedObjectTypes.Project,
    },
    false
  );

  if (!projectFeedItem) return;

  await commonFeedDb.delete(
    projectFeedItem.data.id,
    parentCommonId,
    projectFeedItem.data.type
  );

  await createEvent({
    type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED,
    objectIds: [parentCommonId, projectFeedItem.id],
  });
}
