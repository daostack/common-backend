import { getAuth } from 'firebase-admin/auth';
import { leave } from '../../commons/services/leave';
import { db } from '../../settings';
import { SUBCOLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { User } from '../../shared/interfaces/user/User';
import { userDb } from '../db';

export const markAsDeleted = async (user: User) => {

    const commonsUserMemberAt =
        (await db.collectionGroup(SUBCOLLECTIONS.Members)
            .where('userId', '==', user.uid)
            .get()).docs.map(ref => ref.ref.path.split('/')[1])

    await Promise.all(commonsUserMemberAt.map(async commonId => {
        await leave({ commonId, userId: user.uid })
    }))

    await userDb.update(user.uid, { deleted: true });

    await getAuth().deleteUser(user.uid)

    return true;
}
