import { db } from "../settings";
import { COLLECTIONS, PROPOSALS } from "../shared/enums";
import { Governance } from "../shared/interfaces";

const migration = async () => {
  const govs = await db.collection(COLLECTIONS.Governance).get();

  const mvpGovs = govs.docs.filter(
    (g) => Object.values(g.data().circles).length === 3
  );

  await Promise.all(
    mvpGovs.map(async (gov) => {
      const governance = gov.data() as Governance;
      try {
        const batch = db.batch();

        console.log("starting for ", {
          commonId: governance.commonId,
          governanceId: governance.id,
        });

        const proposals = Object.entries(governance.proposals || {}).reduce(
          (prev, [key, _definition]) => {
            if (
              key !== PROPOSALS.ASSIGN_CIRCLE &&
              key !== PROPOSALS.REMOVE_CIRCLE &&
              key !== PROPOSALS.DELETE_COMMON
            ) {
              if (key === PROPOSALS.MEMBER_ADMITTANCE) {
                return {
                  ...prev,
                  [key]: {
                    global: { discussionDuration: 0, votingDuration: 0 },
                  },
                };
              }
              return { ...prev, [key]: { global: { discussionDuration: 0 } } };
            } else return prev;
          },
          {}
        );

        const assignCircleProposals = Object.entries(
          governance.proposals.ASSIGN_CIRCLE || {}
        ).reduce((prev, [key, _definition]) => {
          return { ...prev, [key]: { global: { discussionDuration: 0 } } };
        }, {});

        batch.set(
          gov.ref,
          {
            circles: {
              0: {
                name: "Supporters",
              },
              1: {
                name: "Team",
              },
              2: {
                name: "Leaders",
              },
            },
            proposals: {
              ...proposals,
              [PROPOSALS.ASSIGN_CIRCLE]: assignCircleProposals,
            },
          },
          { merge: true }
        );

        await batch.commit();

        console.log("succeded for", {
          commonId: governance.commonId,
          governanceId: governance.id,
        });
      } catch (e) {
        console.error("failed for", {
          commonId: governance.commonId,
          governanceId: governance.id,
          error: e,
        });
      }
    })
  );
};

(async () => {
  await migration();
})();
