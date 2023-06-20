// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

import { CommonMembersSubcollection } from "../commons/db/commonMembers/CommonMembersSubcollection";
import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { Governance } from "../shared/interfaces";
import { RecursivePartial } from "../shared/utils";
import { genericWhere } from "../util/db";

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

        batch.set<RecursivePartial<Governance>>(
          gov.ref,
          {
            actions: {
              CREATE_SUBCOMMON: true,
            },
            circles: {
              2: {
                allowedActions: {
                  CREATE_SUBCOMMON: true,
                },
              },
            },
          },
          { merge: true }
        );

        const leaders = await genericWhere(
          CommonMembersSubcollection(governance.commonId),
          {
            circles: {
              map: {
                [2]: governance.circles[2]?.id,
              },
            },
          }
        );

        leaders.forEach((leader) => {
          batch.set(
            db
              .collection(COLLECTIONS.Commons)
              .doc(governance.commonId)
              .collection(SUBCOLLECTIONS.Members)
              .doc(leader.id),
            {
              allowedActions: {
                CREATE_SUBCOMMON: true,
              },
            },
            { merge: true }
          );
        });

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
