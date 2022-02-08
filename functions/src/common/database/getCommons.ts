import admin from 'firebase-admin';
import QuerySnapshot = admin.firestore.QuerySnapshot;

import { CommonsCollection } from './index';
import { CommonError } from '../../util/errors';
import { ICommon } from '../../shared/interfaces/ICommon';
import { IGetCommonsOptions } from '../../shared/interfaces/IGetCommonsOptions';

/**
 * Returns array of all commons matching the criteria
 *
 * @param options - List of params that all of the returned common must match
 */
export const getCommons = async (options: IGetCommonsOptions): Promise<ICommon[]> => {
  let commonsQuery: any = CommonsCollection;

  if (options.commonId) {
    commonsQuery = commonsQuery.where('id', '==', options.commonId);
  }

  if (options.active) {
    commonsQuery = commonsQuery.where('active', '==', options.active);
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
  }

  return (await commonsQuery.get() as QuerySnapshot<ICommon>)
    .docs.map(x => x.data());
};
