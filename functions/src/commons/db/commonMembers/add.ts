import { Timestamp, Transaction } from "firebase-admin/firestore";
import { v4 } from "uuid";
import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { CommonMember } from "../../../shared/interfaces";

interface AddCommonMember {
  commonId: string;
  commonMember: Omit<CommonMember, "joinedAt" | "id">;
}

export const add = async ({ commonId, commonMember }: AddCommonMember) => {
  const id = v4();

  const memberDoc = {
    id,
    joinedAt: Timestamp.now(),
    ...commonMember,
  };

  await CommonMembersSubcollection(commonId).doc(id).set(memberDoc);

  return memberDoc;
};

export const addCommonMemberTransactional = async (
  transaction: Transaction,
  { commonId, commonMember }: AddCommonMember
) => {
  const id = v4();

  const memberDoc = {
    id,
    joinedAt: Timestamp.now(),
    ...commonMember,
  };

  transaction.set(CommonMembersSubcollection(commonId).doc(id), memberDoc);

  return memberDoc;
};
