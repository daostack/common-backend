import * as functions from 'firebase-functions';
import { IDiscussion } from '../../shared/interfaces/discussions/IDiscussion';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../util/db/eventDbService';
import { forceCommonUpdatedAt } from '../../util/helpers/forceCommonUpdatedAt';

export const onDiscussionCreated = functions.firestore
  .document(`/${COLLECTIONS.Discussion}/{id}`)
  .onCreate(async (discussionSnap) => {
    const discussion = discussionSnap.data() as IDiscussion;

    await forceCommonUpdatedAt(discussion.commonId);

    createEvent({
      userId: discussion.ownerId,
      objectId: discussionSnap.id,
      type: EVENT_TYPES.DISCUSSION_CREATED
    });
  });
