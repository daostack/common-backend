// @ts-nocheck
import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums/COLLECTIONS";
import { Governance } from "../shared/interfaces/governance/Governance";
import { UnstructuredRule } from "../shared/interfaces/governance/UnstructuredRules";


const migration = async () => {
    const governances = (await db.collection(COLLECTIONS.Governance).get()).docs
    const batch = db.batch()

    await Promise.all(governances.map(async gov => {
        const govData = gov.data() as Governance

        batch.update(gov.ref, {
            unstructuredRules: Object.values(govData.unstructuredRules).reduce<UnstructuredRule[]>((prev, next) => ([...prev, next]), [])
        })
    }))
    await batch.commit()
}

(async () => {
    await migration()
})()