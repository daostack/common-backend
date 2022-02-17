import { ItemType } from "../../shared/types/ItemType";
import { IProposal } from "../../shared/interfaces/IProposal";
import { IDiscussion } from "../../shared/interfaces/IDiscussion";
import { IDiscussionMessage } from "../../shared/interfaces/IDiscussionMessage";
import { discussionDb } from "../../discussion/database";
import { discussionMessageDb } from "../../discussionMessage/database";
import { proposalDb } from "../../proposals/database";
import { createEvent } from "../../util/db/eventDbService";
import { EVENT_TYPES } from "../../shared/enums/EVENT_TYPES";
import { MODERATION_TYPES } from "../../shared/enums/MODERATION_TYPES";
import { MODERATION_FLAGS } from "../../shared/enums/MODERATION_FLAGS";

/**
 * Mapping each entity to the corresponsing database update function
 * @param  itemId  - the id of the item we want to update
 * @param  item    - the item with all moderation changes
 * @param  type    - type of the item
 */
export const updateEntity = async (
  itemId: string,
  item: ItemType,
  type: string
): Promise<any> => {
  let eventType = "";

  switch (type) {
    case MODERATION_TYPES.discussion:
      eventType = EVENT_TYPES.DISCUSSION_REPORTED;
      await discussionDb.updateDiscussion(itemId, item as IDiscussion);
      break;
    case MODERATION_TYPES.discussionMessage:
      eventType = EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED;
      await discussionMessageDb.updateDiscussionMessage(
        itemId,
        item as IDiscussionMessage
      );
      break;
    case MODERATION_TYPES.proposals:
      eventType = EVENT_TYPES.PROPOSAL_REPORTED;
      await proposalDb.update(item as IProposal);
      break;
    default:
      break;
  }

  // this event creats a notification for the moderator that an item was reported
  if (item.moderation.flag === MODERATION_FLAGS.reported) {
    await createEvent({
      userId: item.moderation.reporter,
      objectId: itemId,
      type: eventType as EVENT_TYPES,
    });
  }
};
