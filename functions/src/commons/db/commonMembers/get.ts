import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { CommonMember } from "../../../shared/interfaces";
import { ArgumentError, CommonError } from "../../../util/errors";
import {
  DbOperationConfig,
  DbOperationType,
  whereOperation,
} from "../../../util";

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

  const [commonMember] = (
    await whereOperation(
      dbConfig,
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
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  if (!commonId)
    throw new ArgumentError("Get many common members", { commonId });

  const commonMembers = (
    await whereOperation(dbConfig, CommonMembersSubcollection(commonId))
  ).docs;

  if (!commonMembers.length && throws)
    throw new CommonError("Common members not found", { commonId });

  return commonMembers?.map((entity) => entity.data());
};
