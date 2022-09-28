import { auth } from 'firebase-admin';
import { isEmpty } from 'lodash';
import { checkLeaveCommonErrors, LEAVE_COMMON_ERRORS } from '../../commons/business/checkLeaveCommonErrors';
import { leave } from '../../commons/services/leave';
import { db } from '../../settings';
import { SUBCOLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { User } from '../../shared/interfaces/User';
import { userDb } from '../db';

export const markAsDeleted = async (user: User) => {

    const commonsUserMemberAt =
        (await db.collectionGroup(SUBCOLLECTIONS.Members)
            .where('userId', '==', user.uid)
            .get()).docs.map(ref => ref.ref.path.split('/')[1])

    const errorsByCommonId: Record<string, LEAVE_COMMON_ERRORS[]> = {}

    await Promise.all(commonsUserMemberAt.map(async commonId => {
        const leaveCommonErrors = await checkLeaveCommonErrors(commonId, user.uid);

        if (leaveCommonErrors.length) errorsByCommonId[commonId] = [...leaveCommonErrors]
    }))

    if (!isEmpty(errorsByCommonId)) return errorsByCommonId;

    await Promise.all(commonsUserMemberAt.map(async commonId => {
        await leave({ commonId, userId: user.uid })
    }))

    await userDb.update(user.uid, { deleted: true });

    await auth().deleteUser(user.uid)

    return true;
}
