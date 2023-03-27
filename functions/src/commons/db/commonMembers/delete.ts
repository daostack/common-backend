import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { ArgumentError, CommonError } from "../../../util/errors";
import { TransactionManager } from "../../../util/dbutils/TransactionManager";


interface DeleteCommonMemberQuery {
    commonId: string,
    userId: string
}

export const deleteCommonMember = async ({ userId, commonId }: DeleteCommonMemberQuery, manager?: TransactionManager) => {

    if (!userId || !commonId) throw new ArgumentError("Delete common member", { userId, commonId })

    const [commonMember] = manager ? 
    (await manager.query(CommonMembersSubcollection(commonId).where("userId", '==', userId))).docs : 
    (await CommonMembersSubcollection(commonId).where("userId", '==', userId).get()).docs

    if (!commonMember) throw new CommonError("Cant delete non existant common member", { userId, commonId });

    return manager ? manager.delete(CommonMembersSubcollection(commonId).doc(commonMember.id)) : commonMember.ref.delete()
}