import { CommonsCollection } from './';
import { Common } from '../../shared/interfaces/commons/Common';
import { GetCommonsOptions } from '../../shared/interfaces/commons/GetCommonsOptions';
import { CommonError } from '../../util/errors';

/**
 * Returns array of all commons matching the criteria
 *
 * @param options - List of params that all of the returned common must match
 */
export const getMany = async (options: GetCommonsOptions): Promise<Common[]> => {
    const {
        commonId,
        state,
        first,
        last,
        after,
    } = options;

    let commonsQuery: any = CommonsCollection;

    if (commonId)
        commonsQuery = commonsQuery.where('id', '==', commonId);

    if (state)
        commonsQuery = commonsQuery.where('state', '==', state);

    // Sorting and paging
    if (first || last) {
        if (first && last) throw new CommonError('Only first or only last can be selected, not both!');

        if (first)
            commonsQuery = commonsQuery
                .orderBy('createdAt', 'asc')
                .limit(first);

        if (last)
            commonsQuery = commonsQuery
                .orderBy('createdAt', 'desc')
                .limit(last);

        if (after)
            commonsQuery = commonsQuery
                .offset(after);
    }

    return (await commonsQuery.get()).docs.map(x => x.data());
};
