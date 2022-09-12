import { firestore } from 'firebase-admin';

import { CommonError } from '../../util/errors';
import { UserCollection } from './UserCollection';
import { User } from '../../shared/interfaces/User';
import { IGetUsersOptions } from '../../shared/interfaces/IGetUsersOptions';

/**
 * Returns array of all votes casted to the user
 *
 * @param options - List of params that all of the returned user must match
 */
export const getUsers = async (options: IGetUsersOptions): Promise<User[]> => {
  let usersQuery: firestore.Query<User> = UserCollection;

  // Validators and warners
  if (options.sortByAsc && options.sortByDesc) {
    logger.warn('Both sorting options are selected');
  }

  if (options.ids) {
    usersQuery = usersQuery.where('id', 'in', options.ids);
  }

  if (options.sortByDesc) {
    usersQuery = usersQuery
      .orderBy(options.sortByDesc, 'desc');
  }

  if (options.sortByAsc) {
    usersQuery = usersQuery
      .orderBy(options.sortByAsc, 'asc');
  }

  // Sorting and paging
  if (options.first || options.last) {
    const { first, last, after } = options;

    if (!options.sortByAsc && !options.sortByDesc) {
      usersQuery = usersQuery
        .orderBy('createdAt', 'desc');
    }

    if (first && last) {
      throw new CommonError('Only first or only last can be selected, not both!');
    }

    if (first) {
      usersQuery = usersQuery
        .limit(first);
    }

    if (last) {
      usersQuery = usersQuery
        .limit(last);
    }

    if (after && after > 0) {
      usersQuery = usersQuery
        .offset(after);
    }
  }

  return (await usersQuery.get() as firestore.QuerySnapshot<User>)
    .docs.map(x => x.data());
};
