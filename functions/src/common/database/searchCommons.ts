import admin from 'firebase-admin';
import QuerySnapshot = admin.firestore.QuerySnapshot;

import { CommonsCollection } from './index';
import { CommonError } from '../../util/errors';
import { ICommon } from '../../shared/interfaces/ICommon';
import { ISearchCommonsOptions } from '../../shared/interfaces/ISearchCommonsOptions';

/**
 * Returns array of all commons matching the criteria
 *
 * @param options - List of params that all of the returned common must match
 */
export const searchCommons = async (options: ISearchCommonsOptions): Promise<ICommon[]> => {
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
  let all = (await commonsQuery.get() as QuerySnapshot<ICommon>).docs.map(x => x.data());
  //all = all.filter( e => e.name.toLowerCase().includes(options.search.toLowerCase()) )
  all = all.slice(skip, skip + limit)
  return all

};
