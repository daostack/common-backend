import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;
import { v4 } from 'uuid';

import { IUser } from '../../shared/interfaces/IUser';
import { UserCollection } from './index';
import { CommonError } from '../../util/errors';
import { BaseEntity } from '../../shared/types/BaseEntity';

export const addUser = async (user: Omit<IUser, BaseEntity>): Promise<IUser> => {
    const userDoc: IUser = {
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),

        ...user
    };

    try {
        await UserCollection
            .doc(userDoc.uid)
            .set(userDoc);
    } catch (err) {
        throw new CommonError('Could not create a user', err);
    }

    return userDoc;
};
