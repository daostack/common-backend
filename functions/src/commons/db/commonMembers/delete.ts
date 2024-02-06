import {
  CommonMembersIndexSubcollection,
  CommonMembersSubcollection,
} from "./CommonMembersSubcollection";
import { ArgumentError } from "../../../util/errors";
import {
  AnyTransactionOperationConfig,
  deleteOperation,
  getOperation,
} from "../../../util";

export const deleteCommonMember = async (
  {
    memberId,
    commonId,
  }: {
    memberId: string;
    commonId: string;
  },
  dbConfig: AnyTransactionOperationConfig
) => {
  if (!memberId) throw new ArgumentError("Delete common member", { memberId });

  const memberDoc = await getOperation(
    dbConfig,
    CommonMembersSubcollection(commonId).doc(memberId)
  );
  const member = memberDoc.data();
  if (!member) {
    return;
  }

  await deleteOperation(dbConfig, memberDoc.ref);
  await deleteOperation(
    dbConfig,
    CommonMembersIndexSubcollection(commonId).doc(member.userId)
  );
};
