import { firestore } from "firebase-admin";
import { CommonMembersSubcollection } from ".";
import { ArgumentError, CommonError } from "../../../util/errors";


interface GetCommonMemberQuery {
    commonId: string,
    userId: string
}

export const get = async ({ userId, commonId }: GetCommonMemberQuery, throws = true) => {

    if (!userId || !commonId) throw new ArgumentError("Get common member", { userId, commonId })

    const [commonMember] = (await CommonMembersSubcollection(commonId).where("userId", '==', userId).get()).docs

    if (!commonMember && throws) throw new CommonError("Common member not found", { userId, commonId });

    return commonMember?.data()
}


interface GetManyCommonMemberQuery {
    commonId: string
}


export const getMany = async ({ commonId }: GetManyCommonMemberQuery, throws = true) => {

    if (!commonId) throw new ArgumentError("Get many common members", { commonId })

    const commonMembers = (await CommonMembersSubcollection(commonId).get()).docs

    if (!commonMembers.length && throws) throw new CommonError("Common members not found", { commonId });

    return commonMembers?.map(entity => entity.data())
}

interface GetCommonMemberTransactional {
    transaction: firestore.Transaction
    commonId: string,
    userId: string
}

export const getCommonMemberTransactional = async ({ transaction, commonId, userId }: GetCommonMemberTransactional, throws = false) => {

    if (!userId || !commonId || !transaction) throw new ArgumentError("Get common member", { userId, commonId })

    const commonMember = (await transaction.get(CommonMembersSubcollection(commonId).where("userId", "==", userId))).docs[0]

    if (!commonMember && throws) throw new CommonError("common member not found", { commonId, userId })

    return commonMember?.data()
}
interface GetCommonMembersTransactional {
    transaction: firestore.Transaction
    commonId: string
}

export const getCommonMembersTransactional = async ({ transaction, commonId }: GetCommonMembersTransactional, throws = false) => {

    if (!commonId || !transaction) throw new ArgumentError("Get common members", { commonId })

    const commonMembers = (await transaction.get(CommonMembersSubcollection(commonId))).docs

    if (!commonMembers.length && throws) throw new CommonError("common members not found", { commonId })

    return commonMembers?.map(entity => entity.data())
}