import admin from 'firebase-admin';
import QuerySnapshot = admin.firestore.QuerySnapshot;
import { IDiscussion } from '../../shared/interfaces/discussions/IDiscussion';
import { discussionCollection } from './';

interface IGetDiscussionsOptions {
    commonId?: string;
}

export const getDiscussions = async (options: IGetDiscussionsOptions): Promise<IDiscussion[]> => {
    let discussionsQuery: any = discussionCollection;

    if (options.commonId) {
        discussionsQuery = discussionsQuery.where('commonId', '==', options.commonId);
    }

    return (await discussionsQuery.get() as QuerySnapshot<IDiscussion>)
        .docs.map(x => x.data());
};
