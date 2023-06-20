import { db } from "../settings";
import { COLLECTIONS, ACTIONS } from "../shared/enums";
import { Circles, Governance } from "../shared/interfaces";

const migration = async () => {
  const governances = (await db.collection(COLLECTIONS.Governance).get()).docs;

  const batch = db.batch();

  governances.forEach((governance) => {
    const data = governance.data() as Governance;

    const circles: Circles = Object.entries(data.circles).reduce(
      (prev, [key]) => {
        return {
          ...prev,
          [key]: { allowedActions: { [ACTIONS.LEAVE_CIRCLE]: true } },
        };
      },
      {}
    );

    batch.set<Partial<Governance>>(
      governance.ref,
      { circles, actions: { [ACTIONS.LEAVE_CIRCLE]: true } },
      { merge: true }
    );
  });

  await batch.commit();
};

(async () => {
  await migration();
})();
