import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums/COLLECTIONS";
import { ACTIONS } from "../shared/enums/governance/ACTIONS";
import { Circles } from "../shared/interfaces/governance/Circles";
import { Governance } from "../shared/interfaces/governance/Governance";

const migration = async () => {
    const governances = (await db.collection(COLLECTIONS.Governance)
        .get()).docs

    const batch = db.batch()

    governances.forEach(governance => {
        const data = governance.data() as Governance

        const circles: Circles = Object.entries(data.circles).reduce((prev, [key,]) => {
            return { ...prev, [key]: { allowedActions: { [ACTIONS.LEAVE_CIRCLE]: true } } }
        }, {})

        batch.set<Partial<Governance>>(governance.ref, { circles, actions: { [ACTIONS.LEAVE_CIRCLE]: true } }, { merge: true })
    })

    await batch.commit()
}

(async () => {
    await migration()
})()