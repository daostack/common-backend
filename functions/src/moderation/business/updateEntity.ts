import { IProposalEntity, ItemType } from 'types';
import { IDiscussion } from '../../shared/interfaces/IDiscussion';
import { IDiscussionMessage } from '../../shared/interfaces/IDiscussionMessage';
import { discussionDb } from '../../discussion/database';
import { discussionMessageDb } from '../../discussionMessage/database';
import { proposalDb } from '../../proposals/database';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { FLAGS, TYPES } from '../constants';

/**
 * Mapping each entity to the corresponsing database update function
 * @param  itemId  - the id of the item we want to update
 * @param  item    - the item with all moderation changes
 * @param  type    - type of the item
 */
export const updateEntity = async (itemId: string, item: ItemType, type: string): Promise<any> => {
  let eventType = '';
  switch (type) {
    case TYPES.discussion:
      eventType = EVENT_TYPES.DISCUSSION_REPORTED;
      await discussionDb.updateDiscussion(itemId, item as IDiscussion);
      break;
    case TYPES.discussionMessage:
      eventType = EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED;
      await discussionMessageDb.updateDiscussionMessage(itemId, item as IDiscussionMessage);
      break;
    case TYPES.proposals:
      eventType = EVENT_TYPES.PROPOSAL_REPORTED;
      await proposalDb.update(item as IProposalEntity);
      break;    
    default:
      break;
  }
  // this event creats a notification for the moderator that an item was reported
  if (item.moderation.flag === FLAGS.reported) {
    await createEvent({
      userId: item.moderation.reporter,
      objectId: itemId,
      type: eventType as EVENT_TYPES
    })
  }
}