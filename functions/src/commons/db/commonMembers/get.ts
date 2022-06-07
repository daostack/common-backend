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