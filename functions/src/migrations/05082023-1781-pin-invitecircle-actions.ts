import { db } from '../settings'
import { COLLECTIONS } from '../shared/enums/COLLECTIONS'
import { ACTIONS } from '../shared/enums/governance/ACTIONS'
import { Governance } from '../shared/interfaces/governance/Governance'

const migration = async () => {
    const governances = (await db.collection(COLLECTIONS.Governance).get()).docs

    const batch = db.batch()

    governances.forEach((governance) => {
        batch.set<Partial<Governance>>(
            governance.ref,
            {
                circles: { 2: { allowedActions: { [ACTIONS.PIN_OR_UNPIN_FEED_ITEMS]: true, [ACTIONS.INVITE_TO_CIRCLE]: true } } },
                actions: { [ACTIONS.PIN_OR_UNPIN_FEED_ITEMS]: true, [ACTIONS.INVITE_TO_CIRCLE]: true },
            },
            { merge: true }
        )
    })

    await batch.commit()
}

;(async () => {
    await migration()
})()
