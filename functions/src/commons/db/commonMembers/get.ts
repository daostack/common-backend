import {
  CommonMembersIndexSubcollection,
  CommonMembersSubcollection,
} from "./CommonMembersSubcollection";
import { CommonMember } from "../../../shared/interfaces";
import { ArgumentError, CommonError } from "../../../util/errors";
import {
  DbOperationConfig,
  DbOperationType,
  getOperation,
  whereOperation,
} from "../../../util";
import { CollectionReference, Query } from "firebase-admin/firestore";

interface GetCommonMemberQuery {
  commonId: string;
  userId: string;
}

export async function get(
  payload: GetCommonMemberQuery,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<CommonMember | never>;
export async function get(
  payload: GetCommonMemberQuery,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<CommonMember | undefined>;
export async function get(
  payload: GetCommonMemberQuery,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  const { commonId, userId } = payload;

  if (!userId || !commonId)
    throw new ArgumentError("Get common member", { userId, commonId });

  const existingIndex = await getOperation(
    dbConfig,
    CommonMembersIndexSubcollection(commonId).doc(userId)
  ).then((snapshot) => snapshot.data());

  let commonMember = undefined;
  if (existingIndex) {
    commonMember = await getOperation(
      dbConfig,
      CommonMembersSubcollection(commonId).doc(existingIndex.id)
    ).then((snapshot) => snapshot.data());
  }

  if (throws === true) {
    if (commonMember) return commonMember;
    else throw new CommonError("Common member not found", { userId, commonId });
  }

  return commonMember;
}

interface GetManyCommonMemberQuery {
  commonId: string;
  userId?: string;
}

export const getMany = async (
  { commonId, userId }: GetManyCommonMemberQuery,
  _throws = true,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  if (!commonId)
    throw new ArgumentError("Get many common members", { commonId });

  let query: CollectionReference<CommonMember> | Query<CommonMember> =
    CommonMembersSubcollection(commonId);
  if (userId) {
    query = query.where("userId", "==", userId);
  }
  const commonMembers = (await whereOperation(dbConfig, query)).docs;

  return commonMembers.map((entity) => entity.data());
};
