import { Timestamp } from 'firebase-admin/firestore';

import { User } from '../../shared/interfaces/user/User';
import { UserCollection } from './UserCollection';
import { CommonError } from '../../util/errors';
import { BaseEntity } from '../../shared/interfaces';
import { DbOperationConfig, setOperation } from '../../util/db/operations';

export const addUser = async (
  user: Omit<User, keyof BaseEntity>,
  config?: DbOperationConfig
): Promise<User> => {
  const userDoc: User = {
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    ...user,
  };

  try {
    await setOperation(config, UserCollection.doc(userDoc.uid), userDoc);
  } catch (err) {
    throw new CommonError('Could not create a user', err);
  }

  return userDoc;
};
