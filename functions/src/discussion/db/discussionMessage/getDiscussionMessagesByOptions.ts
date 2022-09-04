import admin from 'firebase-admin';
import QuerySnapshot = admin.firestore.QuerySnapshot;

import { discussionMessageCollection } from './index';
import { DiscussionMessage } from '../../../shared/interfaces/discussions/DiscussionMessage';


interface IGetDiscussionMessagesOptions {
    commonId?: string;
    ownerId?: string;
    parentId?: string;
}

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
