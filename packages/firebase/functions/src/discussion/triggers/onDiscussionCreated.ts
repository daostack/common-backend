import * as functions from 'firebase-functions';
import { IDiscussionEntity } from '@common/types';

import { Collections } from '../../constants';
import { EVENT_TYPES } from '../../event/event';
import { createEvent } from '../../util/db/eventDbService';
import { forceCommonUpdatedAt } from '../../util/helpers/forceCommonUpdatedAt';

export const onDiscussionCreated = functions.firestore
  .document(`/${Collections.Discussion}/{id}`)
  .onCreate(async (discussionSnap) => {
    const discussion = discussionSnap.data() as IDiscussionEntity;

    await forceCommonUpdatedAt(discussion.commonId);

    createEvent({
      userId: discussion.ownerId,
      objectId: discussionSnap.id,
      type: EVENT_TYPES.DISCUSSION_CREATED
    })
  });