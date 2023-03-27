import { Timestamp } from 'firebase-admin/firestore';

import { User } from '../../shared/interfaces/user/User';
import { UserCollection } from './UserCollection';
import { CommonError } from '../../util/errors';
import { TransactionManager } from '../../util/dbutils/TransactionManager';

export const updateUser = async (userId: string, changes: Partial<User>, manager?: TransactionManager) => {
    const userDoc = {
        uid: userId,
        updatedAt: Timestamp.now(),

        ...changes,
    };

    try {
        if (manager) {
            manager.update(UserCollection
                .doc(userDoc.uid), userDoc);
        } else {
            await UserCollection
                .doc(userDoc.uid)
                .update(userDoc);
        }
    } catch (err) {
        throw new CommonError('Could not update a user\'s data', { err });
    }

    return userDoc;
};
