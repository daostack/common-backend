import { getAuth } from 'firebase-admin/auth';
import { CommonMembersSubcollectionDb } from '../../commons/db/commonMembers';
import { runWithTransactionManager } from '../../util/dbutils/TransactionManager';
import { leave } from '../../commons/services/leave';
import { User } from '../../shared/interfaces/user/User';
import { userDb } from '../db';

export const markAsDeleted = async (user: User) => {
    await runWithTransactionManager(async (user, manager) => {
        const commonsUserMemberAt = await CommonMembersSubcollectionDb.getCommonsOfUser(user.uid)
       
        await Promise.all(commonsUserMemberAt.map(async (commonId: any) => {
            await leave({ commonId, userId: user.uid }, manager)
        }))

        await userDb.update(user.uid, { deleted: true }, manager);
    }, user)

    await getAuth().deleteUser(user.uid);

    return true;
}
