import { ICommonEntity } from '@common/types';
import admin from 'firebase-admin';

import { CommonsCollection } from './index';
import QuerySnapshot = admin.firestore.QuerySnapshot;
import { CommonError } from '../../util/errors';

interface IGetCommonsOptions {
  search?: string;

  skip?: number;

  limit?: number;

  commonId?: string;

  /**
   * Get the last {number} of elements sorted
   * by createdAt date
   */
  last?: number;

  /**
   * Get the first {number} of elements sorted
   * by createdAt date
   */
  first?: number;

  /**
   * If sorting skip {number} elements
   */
  after?: number;
}

/**
 * Returns array of all commons matching the criteria
 *
 * @param options - List of params that all of the returned common must match
 */
export const searchCommons = async (options: IGetCommonsOptions): Promise<ICommonEntity[]> => {
  let commonsQuery: any = CommonsCollection;

  commonsQuery = commonsQuery.where('metadata.searchable', '==', true);

  if (options.commonId) {
    commonsQuery = commonsQuery.where('id', '==', options.commonId);
  }

  // Sorting and paging
  if (options.first || options.last) {
    const { first, last, after } = options;

    if (first && last) {
      throw new CommonError('Only first or only last can be selected, not both!');
    }

    if (first) {
      commonsQuery = commonsQuery
        .orderBy('createdAt', 'asc')
        .limit(first);
    }

    if (last) {
      commonsQuery = commonsQuery
        .orderBy('createdAt', 'desc')
        .limit(last);
    }

    if (after) {
      commonsQuery = commonsQuery
        .offset(after);
    }
  } else {
    commonsQuery = commonsQuery.orderBy('createdAt', 'desc')
  }

  // quick and dirty, since firebase does not support regex
  // the proper way is to use an external indexing service but this will take about 2 days dev.
  // get all the commons and filter by search string, with skip/limit pagination
  let skip = options.skip; if (!skip) skip = 0; skip = Number(skip)
  let limit = options.limit; if (!limit) limit = 100; limit = Number(limit)
  let all = (await commonsQuery.get() as QuerySnapshot<ICommonEntity>).docs.map(x => x.data());
  //all = all.filter( e => e.name.toLowerCase().includes(options.search.toLowerCase()) )
  all = all.slice(skip, skip + limit)
  return all

};
