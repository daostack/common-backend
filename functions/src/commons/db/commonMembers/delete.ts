import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { ArgumentError, CommonError } from "../../../util/errors";
import { Transaction } from "firebase-admin/firestore";

interface DeleteCommonMemberQuery {
  commonId: string;
  userId: string;
}

export const deleteCommonMember = async ({
  userId,
  commonId,
}: DeleteCommonMemberQuery) => {
  if (!userId || !commonId)
    throw new ArgumentError("Delete common member", { userId, commonId });

  const [commonMember] = (
    await CommonMembersSubcollection(commonId)
      .where("userId", "==", userId)
      .get()
  ).docs;

  if (!commonMember)
    throw new CommonError("Cant delete non existant common member", {
      userId,
      commonId,
    });

  return commonMember.ref.delete();
};

export const deleteCommonMemberTransactional = async ({
  transaction,
  memberId,
  commonId,
}: {
  transaction: Transaction;
  memberId: string;
  commonId: string;
}) => {
  if (!memberId) throw new ArgumentError("Delete common member", { memberId });

  return transaction.delete(CommonMembersSubcollection(commonId).doc(memberId));
};
