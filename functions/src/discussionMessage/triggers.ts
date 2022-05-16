import * as functions from 'firebase-functions';
import { IDiscussionMessage } from '../shared/interfaces/discussions/IDiscussionMessage';
import { COLLECTIONS } from '../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES';
import { createEvent } from '../util/db/eventDbService';
import { forceCommonUpdatedAt } from '../util/helpers/forceCommonUpdatedAt';
import { IDiscussion } from '../shared/interfaces/discussions/IDiscussion';
import { discussionDb } from '../discussion/database'
import { ICommon } from '../shared/interfaces/commons/ICommon';
import { commonsDb } from '../commons/db'

exports.watchForNewMessages = functions.firestore
  .document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onCreate(async (snap) => {
    const discussionMessage = snap.data() as IDiscussionMessage;
    await countDiscussionMessages(discussionMessage, +1);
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
    await countDiscussionMessages(discussionMessage, -1);
  });

async function countDiscussionMessages(discussionMessage: IDiscussionMessage, v: number) {
  const discussionId = discussionMessage.discussionId
  let commonId : string
  try {
    const discussion: IDiscussion = await discussionDb.getDiscussion( discussionId )
    let x : number = discussion.messageCount; if ( !x ) x = 0
    commonId = discussion.commonId
    discussion.messageCount = x + v
    await discussionDb.updateDiscussion( discussionId, discussion )
  } catch {
    logger.error("Message is not connected to a discussion.", { discussionMessage } );
  }
  if ( commonId ) {
    try {
      const common: ICommon = await commonsDb.get( commonId )
      let x : number = common.messageCount; if ( !x ) x = 0
      common.messageCount = x + v
      await commonsDb.update( common )
    } catch {
      logger.error("error updating common.messageCount", { commonId });
    }
  }
}
