import { CommonsCollection } from "../commons/db/common/CommonsCollection";
import { CommonMembersSubcollection } from "../commons/db/commonMembers/CommonMembersSubcollection";
import { Common, CommonMember } from "../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  getOperation,
  whereOperation,
} from "./db";

export async function getHierarchicalCommonMembership(
  userId: string,
  commonId: string,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  const groupMemberships: {
    parentCommonId?: string;
    childCommonId?: string;
    commonId: string;
    member: CommonMember;
  }[] = [];
  let currentCommonId: string | undefined = commonId;
  let previousCommonId: string | undefined = undefined;
  while (currentCommonId) {
    const [common, member]: [Common | undefined, CommonMember | undefined] =
      await Promise.all([
        getOperation(dbConfig, CommonsCollection.doc(currentCommonId)).then(
          (snap) => snap.data()
        ),
        whereOperation(
          dbConfig,
          CommonMembersSubcollection(currentCommonId).where(
            "userId",
            "==",
            userId
          )
        ).then((snap) => snap.docs[0]?.data()),
      ]);

    if (!common) {
      break;
    }

    if (member) {
      groupMemberships.push({
        childCommonId: previousCommonId,
        parentCommonId: common.directParent?.commonId,
        commonId: currentCommonId,
        member,
      });
    }

    previousCommonId = currentCommonId;
    currentCommonId = common.directParent?.commonId;
  }

  return groupMemberships;
}
