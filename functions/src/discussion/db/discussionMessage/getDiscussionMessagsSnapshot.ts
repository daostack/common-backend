import admin from 'firebase-admin';
import QuerySnapshot = admin.firestore.QuerySnapshot;

import { discussionMessageCollection } from './index';
import { DiscussionMessage } from '../../../shared/interfaces/discussions/DiscussionMessage';
import { QueryDocumentSnapshot } from 'firebase-functions/v1/firestore';



export const getDiscussionMessagsSnapshot = async (discussionId: string, limit = 1, startDoc: null | QueryDocumentSnapshot) => {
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
