import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;

import { User } from '../../shared/interfaces/User';
import { UserCollection } from './UserCollection';
import { CommonError } from '../../util/errors';

export const updateUser = async (userId: string, changes: Partial<User>) => {
    const userDoc = {
        uid: userId,
        updatedAt: Timestamp.now(),

        ...changes,
    };

    try {
        await UserCollection
            .doc(userDoc.uid)
            .update(userDoc);
    } catch (err) {
        throw new CommonError('Could not update a user\'s data', { err });
    }

    return userDoc;
};
