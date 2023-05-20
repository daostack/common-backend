// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums/COLLECTIONS";
import { FUNDING_ALLOCATION_STATUS } from "../shared/enums/FUNDING_ALLOCATION_STATUS";
import { PROPOSAL_STATE } from "../shared/enums/governance/PROPOSALS";
import { FundsAllocation } from "../shared/interfaces/governance/proposals/FundsAllocation";
import { ALLOCATE_FUNDS_TO } from "../shared/schemas/governance/fundsAllocation";

const migration = async () => {
    const fundsAllocationProposals = (await db.collection(COLLECTIONS.Proposals)
        .where('data.tracker.status', '==', FUNDING_ALLOCATION_STATUS.COMPLETED)
        .where('data.args.to', '==', ALLOCATE_FUNDS_TO.subcommon)
        .where('state', '==', PROPOSAL_STATE.PASSED)
        .get()).docs

    const batch = db.batch()

    fundsAllocationProposals.forEach(proposal => {
        const data = proposal.data() as FundsAllocation

        console.log('Found proposal ', data.id)

        batch.set<FundsAllocation>(proposal.ref, { state: PROPOSAL_STATE.COMPLETED }, { merge: true })
    })

    await batch.commit()
}

(async () => {
    await migration()
})()