import { Timestamp } from 'firebase-admin/firestore';

import { User } from '../../shared/interfaces/user/User';
import { UserCollection } from './UserCollection';
import { CommonError } from '../../util/errors';
import { BaseEntity } from '../../shared/interfaces';

export const addUser = async (user: Omit<User, keyof BaseEntity>): Promise<User> => {
    const userDoc: User = {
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
