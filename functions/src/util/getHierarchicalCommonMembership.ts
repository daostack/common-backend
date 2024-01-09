import { CommonsCollection } from "../commons/db/common/CommonsCollection";
import { CommonMembersSubcollectionDb } from "../commons/db/commonMembers";
import { Common, CommonMember } from "../shared/interfaces";
import { DbOperationConfig, DbOperationType, getOperation } from "./db";

export async function* getHierarchicalCommonMembership(
  userId: string,
  commonId: string,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  let currentCommonId: string | undefined = commonId;
  let previousCommonId: string | undefined = undefined;

  while (currentCommonId) {
    const [common, member]: [Common | undefined, CommonMember | undefined] =
      await Promise.all([
        getOperation(dbConfig, CommonsCollection.doc(currentCommonId)).then(
          (snap) => snap.data()
        ),
        CommonMembersSubcollectionDb.get(
          { commonId: currentCommonId, userId },
          false,
          dbConfig
        ),
      ]);

    if (!common) {
      return; // End the iteration if there's no common
    }

    if (member) {
      yield {
        childCommonId: previousCommonId,
        parentCommonId: common.directParent?.commonId,
        commonId: currentCommonId,
        member,
      };
    }

    previousCommonId = currentCommonId;
    currentCommonId = common.directParent?.commonId;
  }
}
