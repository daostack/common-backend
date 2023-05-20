/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
import { v4 } from "uuid";
import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums/COLLECTIONS";
import { Governance } from "../shared/interfaces/governance/Governance";
import { UnstructuredRule } from "../shared/interfaces/governance/UnstructuredRules";


const migration = async () => {
    const governances = (await db.collection(COLLECTIONS.Governance).get()).docs
    const batch = db.batch()

    await Promise.all(governances.map(async gov => {
        const govData = gov.data() as Governance

        batch.update(gov.ref, {
            unstructuredRules: Object.values(govData.unstructuredRules).reduce<UnstructuredRule[]>((prev, next) => ([...prev, { ...next, id: next?.id || v4() }]), [])
        })
    }))
    await batch.commit()
}

(async () => {
    await migration()
})()