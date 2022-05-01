import * as functions from 'firebase-functions';
import { IDiscussion } from '../shared/interfaces/discussions/IDiscussion';

import { COLLECTIONS } from '../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES';
import { createEvent } from '../util/db/eventDbService';
import { forceCommonUpdatedAt } from '../util/helpers/forceCommonUpdatedAt';

import { ICommon } from '../shared/interfaces/commons/ICommon';
import { commonsDb } from '../commons/db'

export const onDiscussionCreated = functions.firestore
  .document(`/${COLLECTIONS.Discussion}/{id}`)
  .onCreate(async (discussionSnap) => {
    const discussion = discussionSnap.data() as IDiscussion;
    await forceCommonUpdatedAt(discussion.commonId);
    await countDiscussions(discussion.commonId, +1)
    createEvent({
      userId: discussion.ownerId,
      objectId: discussionSnap.id,
      type: EVENT_TYPES.DISCUSSION_CREATED
    });
  });

export const onDiscussionDeleted = functions.firestore
  .document(`/${COLLECTIONS.Discussion}/{id}`)
  .onDelete(async (snap) => {
    const discussion = snap.data() as IDiscussion;
    await countDiscussions(discussion.commonId, -1);
  });

async function countDiscussions(commonId: string, v: number) {
    try {
        if ( commonId ) {
            let common: ICommon = await commonsDb.get( commonId )
            let x : number = common.discussionCount; if ( !x ) x = 0
            common.discussionCount = x + v
            await commonsDb.update( common )
        }
    } catch {
        logger.error("error updating common.discussionCount");
    }

}
  