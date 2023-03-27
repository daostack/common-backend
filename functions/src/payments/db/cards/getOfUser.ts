import { TransactionManager } from "../../../util/dbutils/TransactionManager";
import { CardCollection } from "./CardCollection";

export const getOfUser = async (userId: string, manager?: TransactionManager) => {
  return manager ? 
    (await manager.query(CardCollection.where('ownerId', '==', userId))).docs[0] :
    (await CardCollection.where('ownerId', '==', userId).get()).docs[0];
}