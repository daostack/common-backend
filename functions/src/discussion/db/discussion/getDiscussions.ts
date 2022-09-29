import admin from 'firebase-admin';
import QuerySnapshot = admin.firestore.QuerySnapshot;
import { Discussion } from '../../../shared/interfaces/discussions/Discussion';
import { discussionCollection } from './discussionCollection';

interface IGetDiscussionsOptions {
    commonId?: string;
}

export const getDiscussions = async (options: IGetDiscussionsOptions): Promise<Discussion[]> => {
    let discussionsQuery: any = discussionCollection;

    if (options.commonId) {
        discussionsQuery = discussionsQuery.where('commonId', '==', options.commonId);
    }

    return (await discussionsQuery.get() as QuerySnapshot<Discussion>)
        .docs.map(x => x.data());
};
