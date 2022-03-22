import * as functions from 'firebase-functions';
import { IDiscussionMessage } from '../shared/interfaces/discussions/IDiscussionMessage';
import { COLLECTIONS } from '../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES';
import { createEvent } from '../util/db/eventDbService';
import { forceCommonUpdatedAt } from '../util/helpers/forceCommonUpdatedAt';
import { IDiscussion } from '../shared/interfaces/discussions/IDiscussion';
import { discussionDb } from '../discussion/database'

exports.watchForNewMessages = functions.firestore
  .document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onCreate(async (snap) => {
    const discussionMessage = snap.data() as IDiscussionMessage;
    await countDiscussionMessages(discussionMessage.discussionId, +1);
    await forceCommonUpdatedAt(discussionMessage.commonId);
    await createEvent({
      userId: discussionMessage.ownerId,
      objectId: snap.id,
      type: EVENT_TYPES.MESSAGE_CREATED
    });
  });

exports.watchForDeletedMessages = functions.firestore
  .document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onDelete(async (snap) => {
    const discussionMessage = snap.data() as IDiscussionMessage;
    await countDiscussionMessages(discussionMessage.discussionId, -1);
  });

async function countDiscussionMessages(discussionId: string, v: number) {
  try {
    let discussion: IDiscussion = await discussionDb.getDiscussion(discussionId)
    let x = discussion.messageCount; if (!x) x = 0
    discussion.messageCount = x + v
    await discussionDb.updateDiscussion(discussionId, discussion)
  } catch {
    logger.error("No discussionId");
  }
}
