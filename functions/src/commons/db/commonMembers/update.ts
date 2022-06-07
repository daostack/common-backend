import { CommonMembersSubcollection } from ".";
import { CommonMember } from "../../../shared/interfaces/commons/CommonMember";
import { RecursivePartial } from "../../../shared/utils/RecursivePartial";
import { ArgumentError, CommonError } from "../../../util/errors";


interface UpdateCommonMemberQuery {
    commonId: string,
    userId: string,
    update: RecursivePartial<Omit<CommonMember, 'joinedAt'>>
}

export const update = async ({ userId, commonId, update }: UpdateCommonMemberQuery) => {

    if (!userId || !commonId) throw new ArgumentError("Update common member", { userId, commonId })

    const [commonMember] = (await CommonMembersSubcollection(commonId).where("userId", '==', userId).get()).docs

    if (!commonMember) throw new CommonError("Cant update non existant common member", { userId, commonId });

    return commonMember.ref.update(update)
}