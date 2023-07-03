/* eslint-disable @typescript-eslint/ban-ts-comment */
import { db } from "../settings";
import { COLLECTIONS, ProposalOutcomeUnit } from "../shared/enums";
import { Governance } from "../shared/interfaces";

const migration = async () => {
  const governances = (await db.collection(COLLECTIONS.Governance).get()).docs;

  const batch = db.batch();

  governances.forEach((governanceDoc) => {
    const governance = governanceDoc.data() as Governance;
    const teamCircle = governance.circles[1];
    const leaderCircle = governance.circles[2];
    batch.set<Partial<Governance>>(
      governanceDoc.ref,
      {
        // @ts-ignore
        proposals: {
          ASSIGN_CIRCLE: {
            ...(teamCircle && {
              [teamCircle.id]: {
                global: {
                  minApprove: 1,
                  minApproveUnit: ProposalOutcomeUnit.ABSOLUTE,
                },
              },
            }),
            ...(leaderCircle && {
              [leaderCircle.id]: {
                global: {
                  minApprove: 1,
                  minApproveUnit: ProposalOutcomeUnit.ABSOLUTE,
                },
              },
            }),
          },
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
