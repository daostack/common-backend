import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';

import { addUser } from './add';
import { getUser } from './get';
import { getUsers } from './getMany';
import { getUserByEmail } from './getByEmail';
import { updateUser } from './update';
import { User } from '../../shared/interfaces/User';

export const UserCollection = db.collection(COLLECTIONS.Users)
  .withConverter<User>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): User {
      return snapshot.data() as User;
    },
    toFirestore(object: User | Partial<User>): FirebaseFirestore.DocumentData {
      return object;
    }
  });

export const userDb = {
  add: addUser,
  get: getUser,
  getMany: getUsers,
  getByEmail: getUserByEmail,
  update: updateUser,
};
