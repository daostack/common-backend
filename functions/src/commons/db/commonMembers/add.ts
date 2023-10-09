import { Timestamp } from "firebase-admin/firestore";
import { v4 } from "uuid";
import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { CommonMember } from "../../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  setOperation,
} from "../../../util";

interface AddCommonMember {
  commonId: string;
  commonMember: Omit<CommonMember, "joinedAt" | "id">;
}

export const add = async (
  { commonId, commonMember }: AddCommonMember,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  const id = v4();

  const memberDoc = {
    id,
    joinedAt: Timestamp.now(),
    ...commonMember,
  };

  await setOperation(
    dbConfig,
    CommonMembersSubcollection(commonId).doc(id),
    memberDoc
  );

  return memberDoc;
};
