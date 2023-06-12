import { db } from "../settings";
import { COLLECTIONS, ACTIONS } from "../shared/enums";
import { Governance } from "../shared/interfaces";

const migration = async () => {
  const governances = (await db.collection(COLLECTIONS.Governance).get()).docs;

  const batch = db.batch();

  governances.forEach((governance) => {
    batch.set<Partial<Governance>>(
      governance.ref,
      {
        circles: {
          2: {
            allowedActions: {
              [ACTIONS.PIN_OR_UNPIN_FEED_ITEMS]: true,
              [ACTIONS.INVITE_TO_CIRCLE]: true,
            },
          },
        },
        actions: {
          [ACTIONS.PIN_OR_UNPIN_FEED_ITEMS]: true,
          [ACTIONS.INVITE_TO_CIRCLE]: true,
        },
      },
      { merge: true }
    );
  });

  await batch.commit();
};

(async () => {
  await migration();
})();
