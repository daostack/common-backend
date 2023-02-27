import { ItemType } from '../../shared/types/ItemType';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { Discussion } from '../../shared/interfaces/discussions/Discussion';
import { DiscussionMessage } from '../../shared/interfaces/discussions/DiscussionMessage';
import { discussionDb, discussionMessageDb } from '../../discussion/db';
import { proposalsDb } from '../../proposals/db/proposals';
import { createEvent } from '../../util/dbutils/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { MODERATION_TYPES } from '../../shared/enums/MODERATION_TYPES';
import { MODERATION_FLAGS } from '../../shared/enums/MODERATION_FLAGS';
import { RecursivePartial } from '../../shared/utils/RecursivePartial';
import { FieldValue } from 'firebase-admin/firestore';

const updateDiscussionMessage = async (discussionMessage: DiscussionMessage) => {
  const setVisibile = discussionMessage.moderation?.flag === MODERATION_FLAGS.visible
  await discussionMessageDb.updateDiscussionMessage(discussionMessage.id, discussionMessage);
  await discussionDb.updateDiscussion(discussionMessage.discussionId, { hiddenMessageCount: setVisibile ? FieldValue.increment(-1) : FieldValue.increment(1) })
} 

/**
 * Mapping each entity to the corresponsing database update function
 * @param  itemId  - the id of the item we want to update
 * @param  item    - the item with all moderation changes
 * @param  type    - type of the item
 */
export const updateEntity = async (itemId: string, item: RecursivePartial<ItemType>, type: string) => {
  let eventType = '';

  switch (type) {
    case MODERATION_TYPES.discussion:
      eventType = EVENT_TYPES.DISCUSSION_REPORTED;
      await discussionDb.updateDiscussion(itemId, item as Discussion);
      break;
    case MODERATION_TYPES.discussionMessage:
      eventType = EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED;
      await updateDiscussionMessage(item as DiscussionMessage)
      break;
    case MODERATION_TYPES.proposals:
      eventType = EVENT_TYPES.PROPOSAL_REPORTED;
      await proposalsDb.update(itemId, item as Proposal);
      break;
    default:
      break;
  }

  // this event creats a notification for the moderator that an item was reported
  if (item?.moderation?.flag === MODERATION_FLAGS.reported) {
    await createEvent({
      userId: item.moderation.reporter ?? 'anonymous',
      objectId: itemId,
      type: eventType as EVENT_TYPES,
    });
  }
};
