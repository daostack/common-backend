import * as functions from 'firebase-functions';
import { IDiscussionMessage } from '../shared/interfaces/discussions/IDiscussionMessage';
import { COLLECTIONS } from '../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES';
import { createEvent } from '../util/db/eventDbService';
import { discussionDb } from '../discussion/database'
import { commonsDb } from '../commons/db'
import { num } from '../util/helpers/numeric'
import { proposalsDb } from '../proposals/db';
import { db } from '../settings';

exports.watchForNewMessages = functions.firestore
  .document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onCreate(async (snap) => {
    const discussionMessage = snap.data() as IDiscussionMessage;
    await countDiscussionMessages(discussionMessage, +1);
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
    await countDiscussionMessages(discussionMessage, -1);
  });

async function countDiscussionMessages(discussionMessage: IDiscussionMessage, v: number) {
  const discussionId = discussionMessage.discussionId
  let commonId: string
  try {
    const discussion = await discussionDb.getDiscussion(discussionId)
    commonId = discussion.commonId
    discussion.messageCount = num(discussion.messageCount) + v
    await discussionDb.updateDiscussion(discussionId, discussion)
  } catch {
    // probably connected to a proposal and not a discussion
  }

  if (!commonId) {
    try {
      const proposal = await proposalsDb.get(discussionId)
      commonId = proposal.data.args.commonId
      const messageCount = num(proposal.messageCount) + v
      await db.runTransaction(async t => {
        await proposalsDb.transactional.update(t, proposal.id, { messageCount })
      })
    } catch {
      logger.error("Message is not connected to a discussion or a proposal.", { discussionMessage });
    }
  }

  if (commonId) {
    try {
      const common = await commonsDb.get(commonId)
      await commonsDb.update({ messageCount: num(common.messageCount) + v }, common.id)
    } catch {
      logger.error("error updating common.messageCount", { commonId });
    }
  }
}
