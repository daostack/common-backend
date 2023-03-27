import { Transaction } from 'firebase-admin/firestore';
import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { CommonMember } from "../../../shared/interfaces/commons/CommonMember";
import { RecursivePartial } from "../../../shared/utils/RecursivePartial";
import { ArgumentError, CommonError } from "../../../util/errors";
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


interface UpdateCommonMemberQuery {
    commonId: string,
    update: RecursivePartial<Omit<CommonMember, 'joinedAt'>>
    userId: string,
}

export const update = async ({ userId, commonId, update }: UpdateCommonMemberQuery, manager?: TransactionManager) => {

    if (!userId || !commonId) throw new ArgumentError("Update common member", { userId, commonId })

    const [commonMember] = manager ? 
        (await manager.query(CommonMembersSubcollection(commonId).where("userId", '==', userId))).docs : 
        (await CommonMembersSubcollection(commonId).where("userId", '==', userId).get()).docs

    if (!commonMember) throw new CommonError("Cant update non existant common member", { userId, commonId });

    return commonMember.ref.update(update)
}

interface UpdateCommonMemberTransactional {
    transaction: Transaction
    commonId: string,
    commonMemberId: string
    update: RecursivePartial<Omit<CommonMember, 'joinedAt'>>,
}

export const updateCommonMemberTransactional = async ({ transaction, commonMemberId, commonId, update }: UpdateCommonMemberTransactional) => {

    if (!commonMemberId || !commonId || !transaction) throw new ArgumentError("Update common member", { commonMemberId, commonId })

    return transaction.update(CommonMembersSubcollection(commonId).doc(commonMemberId), update)
}