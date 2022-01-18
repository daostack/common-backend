import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;
import { v4 } from 'uuid';

import { IUser } from '../../shared/interfaces/IUser';
import { UserCollection } from './index';
import { CommonError } from '../../util/errors';

export const addUser = async (user: Partial<IUser>): Promise<IUser> => {
    const userDoc: IUser = {
        uid: v4(),

        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),

        ...(user as IUser),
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
