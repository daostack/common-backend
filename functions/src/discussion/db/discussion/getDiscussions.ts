import { Query } from 'firebase-admin/firestore';
import { Discussion } from '../../../shared/interfaces/discussions/Discussion';
import { discussionCollection } from './discussionCollection';

interface IGetDiscussionsOptions {
    commonId?: string;
}

export const getDiscussions = async (options: IGetDiscussionsOptions): Promise<Discussion[]> => {
    let discussionsQuery: Query = discussionCollection

    if (options.commonId) {
        discussionsQuery = discussionsQuery.where('commonId', '==', options.commonId).where('isDeleted', '==', false)
    }

    return (await discussionsQuery.get()).docs.map((x) => x.data()) as Discussion[]
};
