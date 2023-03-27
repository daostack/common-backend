import { TransactionManager } from "../../util/dbutils/TransactionManager";
import { isCommonMember } from "../business/isCommonMember";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const acceptRules = async (payload: {userId: string, commonId: string}, manager?: TransactionManager) => {
    const {userId, commonId} = payload;
    await isCommonMember(commonId, userId, true, manager);
    await CommonMembersSubcollectionDb.update({ userId, commonId, update: { rulesAccepted: true }}, manager)
};
