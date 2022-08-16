import admin from 'firebase-admin';
import QuerySnapshot = admin.firestore.QuerySnapshot;

import { discussionMessageCollection } from './index';
import { DiscussionMessage } from '../../../shared/interfaces/discussions/DiscussionMessage';
import { Nullable } from '../../../shared/types/Nullable';
import { NotFoundError } from '../../../util/errors';

interface IGetDiscussionMessagesOptions {
  commonId?: string;
  ownerId?: string;
  parentId?: string;
}

export const getDiscussionMessage = async (discussionMessageId: string, throws = false) => {
  const discussionMessage = (await discussionMessageCollection
    .doc(discussionMessageId)
    .get())?.data() as Nullable<DiscussionMessage>;

  if (!discussionMessage && throws) throw new NotFoundError(discussionMessageId, 'discussionMessage');
  return discussionMessage
};

export const getDiscussionMessages = async (discussionId: string, limit = 1, startDoc = null): Promise<DiscussionMessage[]> => {
  const discussionMessagesSnapshot = await getDiscussionMessagsSnapshot(discussionId, limit, startDoc);
  return discussionMessagesSnapshot
    .map(message => message.data() as DiscussionMessage);
};

export const getDiscussionMessagsSnapshot = async (discussionId: string, limit = 1, startDoc = null): Promise<any> => {
  let discussionMessageQuery = discussionMessageCollection
    .where('discussionId', '==', discussionId)
    .orderBy('createTime', 'desc');


  if (startDoc) {
    discussionMessageQuery = discussionMessageQuery.startAfter(startDoc)
  }

  return (await discussionMessageQuery
    .limit(limit)
    .get() as QuerySnapshot<DiscussionMessage>)
    .docs;
};

export const getDiscussionMessagesByOptions = async (options: IGetDiscussionMessagesOptions): Promise<DiscussionMessage[]> => {
  let discussionMessagesQuery: any = discussionMessageCollection;

  if (options.commonId) {
    discussionMessagesQuery = discussionMessagesQuery.where('commonId', '==', options.commonId);
  }

  if (options.ownerId) {
    discussionMessagesQuery = discussionMessagesQuery.where('ownerId', '==', options.ownerId);
  }

  if (options.parentId) {
    discussionMessagesQuery = discussionMessagesQuery.where('parentId', '==', options.parentId);
  }

  return (await discussionMessagesQuery.get() as QuerySnapshot<DiscussionMessage>)
    .docs.map(x => x.data());
};
