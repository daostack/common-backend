
import { discussionMessageCollection } from './index';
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
        .get())
        .docs;
};
