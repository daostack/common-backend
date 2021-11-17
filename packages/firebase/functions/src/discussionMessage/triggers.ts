import * as functions from 'firebase-functions';
import { IDiscussionMessage } from '@common/types';

import { Collections } from '../constants';
import { EVENT_TYPES } from '../event/event';
import { createEvent } from '../util/db/eventDbService';
import { forceCommonUpdatedAt } from '../util/helpers/forceCommonUpdatedAt';

exports.watchForNewMessages = functions.firestore
  .document(`/${Collections.DiscussionMessage}/{id}`)
  .onCreate(async (snap) => {
    const discussionMessage = snap.data() as IDiscussionMessage;

    await forceCommonUpdatedAt(discussionMessage.commonId);
  
    await createEvent({
      userId: discussionMessage.ownerId,
      objectId: snap.id,
      type: EVENT_TYPES.MESSAGE_CREATED
    });
  });