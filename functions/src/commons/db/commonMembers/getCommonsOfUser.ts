import { TransactionManager } from "../../../util/dbutils/TransactionManager"
import { db } from "../../../settings"
import { SUBCOLLECTIONS } from "../../../shared"

export const getCommonsOfUser = async (userId: string, manager?: TransactionManager) => {
  if (manager) {
    return (await manager.query(db.collectionGroup(SUBCOLLECTIONS.Members)
    .where('userId', '==', userId))).docs.map(ref => ref.ref.path.split('/')[1])
  } else {
    return (await db.collectionGroup(SUBCOLLECTIONS.Members)
    .where('userId', '==', userId)
    .get()).docs.map(ref => ref.ref.path.split('/')[1])
  }
  
}