import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { ArgumentError } from "../../../util/errors";
import {
  DbOperationConfig,
  DbOperationType,
  deleteOperation,
} from "../../../util";

export const deleteCommonMember = async (
  {
    memberId,
    commonId,
  }: {
    memberId: string;
    commonId: string;
  },
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  if (!memberId) throw new ArgumentError("Delete common member", { memberId });

  return deleteOperation(
    dbConfig,
    CommonMembersSubcollection(commonId).doc(memberId)
  );
};
