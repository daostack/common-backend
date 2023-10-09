import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { CommonMember } from "../../../shared/interfaces";
import { RecursivePartial } from "../../../shared/utils";
import { ArgumentError } from "../../../util/errors";
import { DbOperationConfig, updateOperation } from "../../../util";

interface UpdateCommonMemberQuery {
  commonId: string;
  commonMemberId: string;
  update: RecursivePartial<Omit<CommonMember, "joinedAt">>;
}

export const update = (
  { commonMemberId, commonId, update }: UpdateCommonMemberQuery,
  dbConfig: DbOperationConfig
) => {
  if (!commonMemberId || !commonId)
    throw new ArgumentError("Update common member", {
      commonMemberId,
      commonId,
    });

  return updateOperation(
    dbConfig,
    CommonMembersSubcollection(commonId).doc(commonMemberId),
    update
  );
};
