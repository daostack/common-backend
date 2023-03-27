import { Transaction } from "firebase-admin/firestore";
import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { CommonMember } from "../../../shared/interfaces/commons/CommonMember";
import { ArgumentError, CommonError } from "../../../util/errors";
import { TransactionManager } from "../../../util/dbutils/TransactionManager";

interface GetCommonMemberQuery {
  commonId: string;
  userId: string;
}

async function get(
  payload: GetCommonMemberQuery,
  throws: true, 
  manager?: TransactionManager
): Promise<CommonMember | never>;
async function get(
  payload: GetCommonMemberQuery,
  throws: false, 
  manager?: TransactionManager
): Promise<CommonMember | undefined>;
async function get(
  payload: GetCommonMemberQuery, 
  throws: boolean, 
  manager?: TransactionManager) {
  const { commonId, userId } = payload;

  if (!userId || !commonId)
    throw new ArgumentError("Get common member", { userId, commonId });

  const [commonMember] = manager ? 
    (await manager.query(CommonMembersSubcollection(commonId)
      .where("userId", "==", userId))).docs :
    (await CommonMembersSubcollection(commonId)
      .where("userId", "==", userId)
      .get()).docs;

  if (throws === true) {
    if (commonMember?.exists) return commonMember.data() as CommonMember;
    else throw new CommonError("Common member not found", { userId, commonId });
  }

  return commonMember?.data();
}

interface GetCommonMemberTransactional {
  transaction: Transaction;
  commonId: string;
  userId: string;
}

async function getCommonMemberTransactional(
  payload: GetCommonMemberTransactional,
  throws: true
): Promise<CommonMember | never>;
async function getCommonMemberTransactional(
  payload: GetCommonMemberTransactional,
  throws: false
): Promise<CommonMember | undefined>;
async function getCommonMemberTransactional(
  payload: GetCommonMemberTransactional,
  throws: boolean
) {
  const { commonId, userId, transaction } = payload;

  if (!userId || !commonId || !transaction)
    throw new ArgumentError("Get common member", { userId, commonId });

  const [commonMember] = (
    await transaction.get(
      CommonMembersSubcollection(commonId).where("userId", "==", userId)
    )
  ).docs;

  if (throws === true) {
    if (commonMember?.exists) return commonMember.data() as CommonMember;
    else throw new CommonError("Common member not found", { userId, commonId });
  }

  return commonMember?.data();
}

interface GetManyCommonMemberQuery {
  commonId: string;
}

export const getMany = async (
  { commonId }: GetManyCommonMemberQuery,
  throws = true,
  manager?: TransactionManager
) => {
  if (!commonId)
    throw new ArgumentError("Get many common members", { commonId });

  const commonMembers = manager ? (await manager.query(CommonMembersSubcollection(commonId))).docs : (await CommonMembersSubcollection(commonId).get()).docs;

  if (!commonMembers.length && throws)
    throw new CommonError("Common members not found", { commonId });

  return commonMembers?.map((entity) => entity.data());
};


export { get, getCommonMemberTransactional };
