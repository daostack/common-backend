import { Timestamp } from "firebase-admin/firestore";
import { v4 } from "uuid";
import {
  CommonMembersIndexSubcollection,
  CommonMembersSubcollection,
} from "./CommonMembersSubcollection";
import { CommonMember } from "../../../shared/interfaces";
import {
  AlreadyExistsError,
  ArgumentError,
  DbOperationConfig,
  DbOperationType,
  getOperation,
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
  if (!commonMember.userId) {
    throw new ArgumentError("commonMember.userId", commonMember.userId);
  }

  const uniqueKey = commonMember.userId;
  const existingIndex = await getOperation(
    dbConfig,
    CommonMembersIndexSubcollection(commonId).doc(uniqueKey)
  ).then((snapshot) => snapshot.data());

  if (existingIndex) {
    throw new AlreadyExistsError("CommonFeedObjectUserUnique");
  }

  const id = v4();

  const memberDoc = {
    id,
    joinedAt: Timestamp.now(),
    ...commonMember,
  };

  await setOperation(
    dbConfig,
    CommonMembersIndexSubcollection(commonId).doc(uniqueKey),
    {
      id,
    }
  );
  await setOperation(
    dbConfig,
    CommonMembersSubcollection(commonId).doc(id),
    memberDoc
  );

  return memberDoc;
};
