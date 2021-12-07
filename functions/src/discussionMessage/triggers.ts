import * as functions from 'firebase-functions';
import { IDiscussionMessage } from '../shared/interfaces/IDiscussionMessage';

import { COLLECTIONS } from '../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES';
import { createEvent } from '../util/db/eventDbService';
import { forceCommonUpdatedAt } from '../util/helpers/forceCommonUpdatedAt';

exports.watchForNewMessages = functions.firestore
  .document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onCreate(async (snap) => {
    const discussionMessage = snap.data() as IDiscussionMessage;

    await forceCommonUpdatedAt(discussionMessage.commonId);
  
    await createEvent({
      userId: discussionMessage.ownerId,
      objectId: snap.id,
      type: EVENT_TYPES.MESSAGE_CREATED
    });
  });
