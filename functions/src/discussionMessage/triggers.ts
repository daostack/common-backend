import * as functions from 'firebase-functions';
import { IDiscussionMessage } from '../shared/interfaces/IDiscussionMessage';
import { COLLECTIONS } from '../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES';
import { createEvent } from '../util/db/eventDbService';
import { forceCommonUpdatedAt } from '../util/helpers/forceCommonUpdatedAt';
import { IDiscussion } from '../shared/interfaces/IDiscussion';
import { discussionDb } from '../discussion/database'
import { db } from '../util';

exports.watchForNewMessages = functions.firestore
  .document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onCreate(async (snap) => {
    const discussionMessage = snap.data() as IDiscussionMessage;
    await forceCommonUpdatedAt(discussionMessage.commonId);
    await countDiscussionMessages(discussionMessage.discussionId, +1);
    await createEvent({
      userId: discussionMessage.ownerId,
      objectId: snap.id,
      type: EVENT_TYPES.MESSAGE_CREATED
    });

    // TEMP - trigger recounting-of-all-discussion-messages migration
    if ( discussionMessage.text == 'countAllDiscussionMessages' ) countAllDiscussionMessages()

  });

exports.watchForDeletedMessages = functions.firestore
  .document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onDelete(async (snap) => {
    const discussionMessage = snap.data() as IDiscussionMessage;
    await countDiscussionMessages(discussionMessage.discussionId, -1);
  });

async function countDiscussionMessages(discussionId : string, v: number) {
  let discussion : IDiscussion = await discussionDb.getDiscussion(discussionId)
  let x = discussion.messageCount; if ( !x ) x = 0
  discussion.messageCount = x + v
  await discussionDb.updateDiscussion( discussion.id, discussion)

  // TEMP
  console.log ( discussion.id + ' --- ' + discussion.messageCount )

}

import admin from 'firebase-admin';
import QuerySnapshot = admin.firestore.QuerySnapshot;
async function countAllDiscussionMessages() {
   let discussions = (await db.collection(COLLECTIONS.Discussion).get() as QuerySnapshot<IDiscussion> ).docs.map( e => e.data() )
  for ( let discussion of discussions ) {
    let messages = (await db.collection(COLLECTIONS.DiscussionMessage).where( 'id', '==', discussion.id ).get() as QuerySnapshot<IDiscussionMessage> ).docs.map( e => e.data() )
    discussion.messageCount = messages.length
    await discussionDb.updateDiscussion( discussion.id, discussion)

    // TEMP
    console.log ( discussion.id + ' --- ' + discussion.messageCount )

  }
}

