import { Transaction } from 'firebase-admin/firestore';
import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { CommonMember } from "../../../shared/interfaces/commons/CommonMember";
import { ArgumentError, CommonError } from "../../../util/errors";
import { DbOperationConfig, queryOperation } from '../../../util/db/operations';


interface GetCommonMemberQuery {
    commonId: string,
    userId: string
}


async function get(payload: GetCommonMemberQuery, throws: true, config?: DbOperationConfig): Promise<CommonMember | never>;
async function get(payload: GetCommonMemberQuery, throws: false, config?: DbOperationConfig): Promise<CommonMember | undefined>;
async function get(payload: GetCommonMemberQuery, throws: boolean, config?: DbOperationConfig) {

    const { commonId, userId } = payload;

    if (!userId || !commonId) throw new ArgumentError("Get common member", { userId, commonId })

    const [commonMember] = (await queryOperation(config, CommonMembersSubcollection(commonId).where("userId", '==', userId))).docs

    if (throws === true) {
        if (commonMember?.exists) return commonMember.data() as CommonMember
        else throw new CommonError("Common member not found", { userId, commonId });
    };

    return commonMember?.data();
}

interface GetCommonMemberTransactional {
    transaction: Transaction
    commonId: string,
    userId: string
}

async function getCommonMemberTransactional(payload: GetCommonMemberTransactional, throws: true): Promise<CommonMember | never>;
async function getCommonMemberTransactional(payload: GetCommonMemberTransactional, throws: false): Promise<CommonMember | undefined>;
async function getCommonMemberTransactional(payload: GetCommonMemberTransactional, throws: boolean) {

    const { commonId, userId, transaction } = payload;

    if (!userId || !commonId || !transaction) throw new ArgumentError("Get common member", { userId, commonId })

    const [commonMember] = (await transaction.get(CommonMembersSubcollection(commonId).where("userId", "==", userId))).docs

    if (throws === true) {
        if (commonMember?.exists) return commonMember.data() as CommonMember
        else throw new CommonError("Common member not found", { userId, commonId });
    };

    return commonMember?.data();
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

interface GetCommonMembersTransactional {
    transaction: Transaction
    commonId: string
}

export const getCommonMembersTransactional = async ({ transaction, commonId }: GetCommonMembersTransactional, throws = false) => {

    if (!commonId || !transaction) throw new ArgumentError("Get common members", { commonId })

    const commonMembers = (await transaction.get(CommonMembersSubcollection(commonId))).docs

    if (!commonMembers.length && throws) throw new CommonError("common members not found", { commonId })

    return commonMembers?.map(entity => entity.data())
}

export { get, getCommonMemberTransactional }