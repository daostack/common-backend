import { TransactionManager } from "../../../util/dbutils/TransactionManager"
import { CommonMembersSubcollection } from "./CommonMembersSubcollection"

export const getCircleMembers = async (commonId: string, circleId: string, manager?: TransactionManager) => {
  if (manager) {
    return (await manager.query(CommonMembersSubcollection(commonId).where('circleIds', 'array-contains', circleId))).docs.map(mod => mod.data())
  } else {
    return (await CommonMembersSubcollection(commonId).where('circleIds', 'array-contains', circleId).get()).docs.map(mod => mod.data())
  }
}