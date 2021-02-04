import { firestore } from 'firebase-admin/lib/firestore';
import { Collections } from '../../constants';
import { db } from '../../util';

import { IUserEntity } from '@common/types';
import { getUser } from './getUser';

import { getUserByEmail } from './getUserByEmail';
import { updateUser } from './updateUser';

export const UserCollection = db.collection(Collections.Users)
  .withConverter<IUserEntity>({
    fromFirestore(snapshot: firestore.QueryDocumentSnapshot): IUserEntity {
      return snapshot.data() as IUserEntity;
    },
    toFirestore(object: IUserEntity | Partial<IUserEntity>): firestore.DocumentData {
      return object;
    }
  });

export const userDb = {
  get: getUser,
  getByEmail: getUserByEmail,
  update: updateUser
};