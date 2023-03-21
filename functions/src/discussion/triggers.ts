import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';
import { Discussion } from '../shared/interfaces/discussions/Discussion';

import { COLLECTIONS } from '../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES';
import { createEvent } from '../util/db/eventDbService';

import { countDiscussions } from './business/discussion/countDiscussions';
import { DiscussionMessage } from '../shared/interfaces/discussions/DiscussionMessage';
import { countDiscussionMessages } from './business/discussionMessage/countDiscussionMessages';
import { updateLastMessage } from './business/discussion/updateLastMessage';
import { commonFeedDb } from '../commons/db/commonFeed';
import { incrementFeedObjectCountForUsers } from '../commons/business/incrementFeedObjectCountForUser';
import { proposalsDb } from '../proposals/db/proposals';

export const onDiscussionCreated = functions.region(...regions).runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).firestore
  .document(`/${COLLECTIONS.Discussion}/{id}`)
  .onCreate(async (discussionSnap) => {
    const discussion = discussionSnap.data() as Discussion;
    await countDiscussions(discussion.commonId, +1)
  });

export const onDiscussionUpdated = functions.region(...regions).runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).firestore
  .document(`/${COLLECTIONS.Discussion}/{id}`)
  .onUpdate(async (update) => {
    const currDiscussion = update.after.data() as Discussion;

    if (currDiscussion?.proposalId) {
      await proposalsDb.update(currDiscussion.proposalId, { updatedAt: currDiscussion.updatedAt })
      await commonFeedDb.update(
        { updatedAt: currDiscussion.updatedAt },
        currDiscussion.proposalId, currDiscussion.commonId)
    } else {
      await commonFeedDb.update(
        { circleVisibility: currDiscussion?.circleVisibility || [], updatedAt: currDiscussion.updatedAt },
        currDiscussion.id, currDiscussion.commonId)
    }
  });

export const onDiscussionDeleted = functions.region(...regions).runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).firestore
  .document(`/${COLLECTIONS.Discussion}/{id}`)
  .onDelete(async (snap) => {
    const discussion = snap.data() as Discussion;
    await countDiscussions(discussion.commonId, -1);
  });


export const watchForNewMessages = functions.region(...regions).runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).firestore
  .document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onCreate(async (snap) => {
    const discussionMessage = snap.data() as DiscussionMessage;
    await updateLastMessage(discussionMessage.discussionId)
    await countDiscussionMessages(discussionMessage, +1);
    await incrementFeedObjectCountForUsers(discussionMessage.id)
    await createEvent({
      userId: discussionMessage.ownerId,
      objectId: snap.id,
      type: EVENT_TYPES.MESSAGE_CREATED
    });
  });

export const watchForDeletedMessages = functions.region(...regions).runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).firestore
  .document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onDelete(async (snap) => {
    const discussionMessage = snap.data() as DiscussionMessage;
    await countDiscussionMessages(discussionMessage, -1);
  });

