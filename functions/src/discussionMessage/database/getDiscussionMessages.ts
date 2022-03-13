import admin from 'firebase-admin';
import QuerySnapshot = admin.firestore.QuerySnapshot;

import { discussionMessageCollection } from './index';
import { IDiscussionMessage } from '../../shared/interfaces/IDiscussionMessage';
import { Nullable } from '../../shared/types/Nullable';

interface IGetDiscussionMessagesOptions {
  commonId?: string;
  ownerId?: string;
  parentId?: string;
}

export const getDiscussionMessage = async (discussionMessageId: string) : Promise<IDiscussionMessage> => {
  const discussionMessage = (await discussionMessageCollection
    .doc(discussionMessageId)
    .get()).data() as Nullable<IDiscussionMessage>;
  return discussionMessage
};

export const getDiscussionMessages = async (discussionId: string, limit = 1, startDoc = null) : Promise<IDiscussionMessage[]> => {
    const discussionMessagesSnapshot = await getDiscussionMessagsSnapshot(discussionId, limit, startDoc);
    return discussionMessagesSnapshot
      .map(message => message.data() as IDiscussionMessage );
};

export const getDiscussionMessagsSnapshot = async (discussionId: string, limit = 1, startDoc = null) : Promise<any> => {
  let discussionMessageQuery = discussionMessageCollection
      .where('discussionId', '==', discussionId)
      .orderBy('createTime', 'desc');
      

    if (startDoc) {
      discussionMessageQuery = discussionMessageQuery.startAfter(startDoc)
    }

    return (await discussionMessageQuery
      .limit(limit)
      .get() as QuerySnapshot<IDiscussionMessage>)
      .docs;
};

export const getDiscussionMessagesByOptions = async (options: IGetDiscussionMessagesOptions): Promise<IDiscussionMessage[]> => {
  let discussionMessagesQuery: any = discussionMessageCollection;

  if(options.commonId) {
    discussionMessagesQuery = discussionMessagesQuery.where('commonId', '==', options.commonId);
  }

  if(options.ownerId) {
    discussionMessagesQuery = discussionMessagesQuery.where('ownerId', '==', options.ownerId);
  }

  if(options.parentId) {
    discussionMessagesQuery = discussionMessagesQuery.where('parentId', '==', options.parentId);
  }

  return (await discussionMessagesQuery.get() as QuerySnapshot<IDiscussionMessage>)
    .docs.map(x => x.data());
};
