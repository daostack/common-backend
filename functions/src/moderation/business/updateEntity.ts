import { ItemType } from "../../shared/types";
import { Discussion, DiscussionMessage } from "../../shared/interfaces";
import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { createEvent } from "../../util/db";
import {
  EVENT_TYPES,
  MODERATION_TYPES,
  MODERATION_FLAGS,
} from "../../shared/enums";
import { RecursivePartial } from "../../shared/utils";
import { FieldValue } from "firebase-admin/firestore";

const updateDiscussionMessage = async (
  discussionMessage: DiscussionMessage
) => {
  const setVisibile =
    discussionMessage.moderation?.flag === MODERATION_FLAGS.visible;
  await discussionMessageDb.updateDiscussionMessage(
    discussionMessage.id,
    discussionMessage
  );
  await discussionDb.updateDiscussion(discussionMessage.discussionId, {
    hiddenMessageCount: setVisibile
      ? FieldValue.increment(-1)
      : FieldValue.increment(1),
  });
};

/**
 * Mapping each entity to the corresponsing database update function
 * @param  itemId  - the id of the item we want to update
 * @param  item    - the item with all moderation changes
 * @param  type    - type of the item
 */
export const updateEntity = async (
  itemId: string,
  item: RecursivePartial<ItemType>,
  type: string
) => {
  let eventType:
    | EVENT_TYPES.DISCUSSION_REPORTED
    | EVENT_TYPES.PROPOSAL_REPORTED
    | EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED
    | undefined;

  switch (type) {
    case MODERATION_TYPES.discussion:
      eventType = EVENT_TYPES.DISCUSSION_REPORTED;
      await discussionDb.updateDiscussion(itemId, item as Discussion);
      break;
    case MODERATION_TYPES.discussionMessage:
      eventType = EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED;
      await updateDiscussionMessage(item as DiscussionMessage);
      break;
    case MODERATION_TYPES.proposals:
      eventType = EVENT_TYPES.PROPOSAL_REPORTED;
      await proposalsDb.update(itemId, item);
      break;
    default:
      break;
  }

  // this event creats a notification for the moderator that an item was reported
  if (item?.moderation?.flag === MODERATION_FLAGS.reported && eventType) {
    await createEvent({
      userId: item.moderation.reporter ?? "anonymous",
      objectId: itemId,
      type: eventType,
    });
  }
};
