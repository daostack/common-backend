// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

import { db } from "../settings";
import {
  COLLECTIONS,
  FUNDING_ALLOCATION_STATUS,
  PROPOSAL_STATE,
} from "../shared/enums";
import { FundsAllocation } from "../shared/interfaces";
import { ALLOCATE_FUNDS_TO } from "../shared/schemas";

const migration = async () => {
  const fundsAllocationProposals = (
    await db
      .collection(COLLECTIONS.Proposals)
      .where("data.tracker.status", "==", FUNDING_ALLOCATION_STATUS.COMPLETED)
      .where("data.args.to", "==", ALLOCATE_FUNDS_TO.subcommon)
      .where("state", "==", PROPOSAL_STATE.PASSED)
      .get()
  ).docs;

  const batch = db.batch();

  fundsAllocationProposals.forEach((proposal) => {
    const data = proposal.data() as FundsAllocation;

    console.log("Found proposal ", data.id);

    batch.set<FundsAllocation>(
      proposal.ref,
      { state: PROPOSAL_STATE.COMPLETED },
      { merge: true }
    );
  });

  await batch.commit();
};

(async () => {
  await migration();
})();
