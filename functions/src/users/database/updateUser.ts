import { firestore } from 'firebase-admin';

import { IUser } from '../../shared/interfaces/IUser';
import { NotFoundError } from '../../util/errors';
import { Nullable } from '../../shared/types/Nullable';
import { WithRequired } from '../../shared/types/WithRequired';
import { UserCollection } from './index';

/**
 * Updates the user in the backing store
 *
 * @param user - The updated user
 */
export const updateUser = async (user: WithRequired<IUser, 'id'> | IUser): Promise<WithRequired<IUser, 'id'>> => {
  const isUserExists = !!((await UserCollection
    .doc(user.id)
    .get()).data() as Nullable<IUser>);

  if(!isUserExists) throw new NotFoundError(user.id, 'user');

  const userDoc = {
    ...user,

    updatedAt: firestore.Timestamp.now(),
  };

  await UserCollection
   .doc(userDoc.id)
   .update(userDoc);

  return user;
};
