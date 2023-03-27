import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { Discussion } from '../shared/interfaces/discussions/Discussion';

import { COLLECTIONS } from '../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES';
import { createEvent } from '../util/dbutils/eventDbService';

import { countDiscussions } from './business/discussion/countDiscussions';
import { DiscussionMessage } from '../shared/interfaces/discussions/DiscussionMessage';
import { countDiscussionMessages } from './business/discussionMessage/countDiscussionMessages';
import { updateLastMessage } from './business/discussion/updateLastMessage';
import { commonFeedDb } from '../commons/db/commonFeed';
import { incrementFeedObjectCountForUsers } from '../commons/business/incrementFeedObjectCountForUser';
import { proposalsDb } from '../proposals/db/proposals';
import { CommonFeedObject } from '../shared/interfaces/commons/CommonFeedObject';
import { discussionMessageCollection } from './db/discussionMessage';
import { FeedItemFollowsDb } from '../users/db/feedItemFollows';

export const onDiscussionCreated = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
  .document(`/${COLLECTIONS.Discussion}/{id}`)
  .onCreate(async (discussionSnap) => {
    const discussion = discussionSnap.data() as Discussion;
    await countDiscussions(discussion.commonId, +1)
  });

export const onDiscussionUpdated = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
  .document(`/${COLLECTIONS.Discussion}/{id}`)
  .onUpdate(async (update) => {
    const currDiscussion = update.after.data() as Discussion;
    const prevDiscussion = update.before.data() as Discussion;

    const feedItem = await commonFeedDb.get(currDiscussion.id, currDiscussion.commonId, false);

    let messageContent: CommonFeedObject['data']['lastMessage'] = undefined;
    let lastMessage: DiscussionMessage | undefined = undefined;
    try {
      if (prevDiscussion.lastMessage?.toMillis() < currDiscussion.lastMessage?.toMillis()) {
        lastMessage = (await discussionMessageCollection.orderBy('createdAt', 'desc').limit(1).get()).docs[0].data();
        messageContent = {
          userName: lastMessage.ownerName,
          content: lastMessage.text
        }
      }
    } catch (err) {
      logger.error('onDiscussionUpdated: couldnt get last message', err)
    }

    if (currDiscussion?.proposalId) {
      await proposalsDb.update(currDiscussion.proposalId, { updatedAt: currDiscussion.updatedAt })
      await commonFeedDb.update(
        { updatedAt: currDiscussion.updatedAt, ...(messageContent && { data: { lastMessage: messageContent } }) },
        currDiscussion.proposalId, currDiscussion.commonId)

      if (lastMessage && feedItem) {
        await FeedItemFollowsDb.add({
          type: feedItem.data.type,
          feedItemId: feedItem.id,
          emailSubscribed: true,
          pushSubscribed: true,
          commonId: currDiscussion.commonId
        }, lastMessage.ownerId)
      }
    } else {
      await commonFeedDb.update(
        {
          circleVisibility: currDiscussion?.circleVisibility || [],
          updatedAt: currDiscussion.updatedAt,
          ...(messageContent && { data: { lastMessage: messageContent } })
        },
        currDiscussion.id, currDiscussion.commonId)

      if (lastMessage && feedItem) {
        await FeedItemFollowsDb.add({
          type: feedItem.data.type,
          feedItemId: feedItem.id,
          emailSubscribed: true,
          pushSubscribed: true,
          commonId: currDiscussion.commonId
        }, lastMessage.ownerId)
      }
    }
  });

export const onDiscussionDeleted = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
  .document(`/${COLLECTIONS.Discussion}/{id}`)
  .onDelete(async (snap) => {
    const discussion = snap.data() as Discussion;
    await countDiscussions(discussion.commonId, -1);
  });


export const watchForNewMessages = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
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

export const watchForDeletedMessages = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
  .document(`/${COLLECTIONS.DiscussionMessage}/{id}`)
  .onDelete(async (snap) => {
    const discussionMessage = snap.data() as DiscussionMessage;
    await countDiscussionMessages(discussionMessage, -1);
  });

