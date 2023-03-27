import { TransactionManager } from "src/util/dbutils/TransactionManager";
import { db } from "../../settings"
import { COLLECTIONS } from "../../shared/enums/COLLECTIONS"
import { SupportersData } from "../../shared/interfaces/SupportersFlow"



export const setSupportersFlow = async (payload: SupportersData, manager?: TransactionManager) => {

    const [supporterFlow] = manager ? 
        (await manager.query(db.collection(COLLECTIONS.Supporters).where('commonId', '==', payload.commonId))).docs : 
        (await db.collection(COLLECTIONS.Supporters).where('commonId', '==', payload.commonId).get()).docs

    if (supporterFlow?.exists) {
        supporterFlow.ref.set(payload)
    } else {
        manager ? 
            manager.set(db.collection(COLLECTIONS.Supporters).doc(),payload) :
            db.collection(COLLECTIONS.Supporters).doc().set(payload);
    }

    return payload

};
