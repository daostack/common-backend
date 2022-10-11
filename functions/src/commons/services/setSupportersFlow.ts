import { db } from "../../settings"
import { COLLECTIONS } from "../../shared/enums/COLLECTIONS"
import { SupportersData } from "../../shared/interfaces/SupportersFlow"



export const setSupportersFlow = async (payload: SupportersData) => {

    const [supporterFlow] = (await db.collection(COLLECTIONS.Supporters).where('commonId', '==', payload.commonId).get()).docs

    if (supporterFlow?.exists) {
        supporterFlow.ref.set(payload)
    } else {
        db.collection(COLLECTIONS.Supporters).doc().set(payload);
    }

    return payload

};
