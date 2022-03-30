/*global FirebaseFirestore*/
import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';

import { addUser } from './add';
import { getUser } from './get';
import { getUsers } from './getMany';
import { getUserByEmail } from './getByEmail';
import { updateUser } from './update';
import { deleteUser } from './delete';
import { IUser } from '../../shared/interfaces/IUser';

export const UserCollection = db.collection(COLLECTIONS.Users)
  .withConverter<IUser>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IUser {
      return snapshot.data() as IUser;
    },
    toFirestore(object: IUser | Partial<IUser>): FirebaseFirestore.DocumentData {
      return object;
    }
  });

export const userDb = {
  add: addUser,
  get: getUser,
  getMany: getUsers,
  getByEmail: getUserByEmail,
  update: updateUser,
  delete: deleteUser,
};
