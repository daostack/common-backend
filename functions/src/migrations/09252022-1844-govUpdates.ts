import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import { Governance } from "../shared/interfaces";
import { WriteBatch } from "firebase-admin/firestore";

const migration = async () => {
  const governancesSnap = await db.collection(COLLECTIONS.Governance).get();
  const batches: WriteBatch[] = [];
  governancesSnap.docs.forEach(async (governanceDoc) => {
    const governance = governanceDoc.data() as Governance;
    const batch = db.batch();
    batch.set(
      governanceDoc.ref,
      {
        proposals: {
          ...(governance.proposals.MEMBER_ADMITTANCE && {
            MEMBER_ADMITTANCE: {
              global: {
                minApproveUnit: "percent",
                maxRejectUnit: "percent",
              },
            },
          }),
          ...(governance.proposals.FUNDS_ALLOCATION && {
            FUNDS_ALLOCATION: {
              global: {
                minApproveUnit: "percent",
                maxRejectUnit: "percent",
              },
            },
          }),
          ...(governance.proposals.SURVEY && {
            SURVEY: {
              global: {
                minApproveUnit: "percent",
                maxRejectUnit: "percent",
              },
            },
          }),
          ...(governance.proposals.ASSIGN_CIRCLE && {
            ASSIGN_CIRCLE: Object.keys(
              governance.proposals.ASSIGN_CIRCLE
            ).reduce(
              (acc, circleId) => ({
                ...acc,
                [circleId]: {
                  global: {
                    minApproveUnit: "percent",
                    maxRejectUnit: "percent",
                  },
                },
              }),
              {}
            ),
          }),
          ...(governance.proposals.REMOVE_CIRCLE && {
            REMOVE_CIRCLE: Object.keys(
              governance.proposals.REMOVE_CIRCLE
            ).reduce(
              (acc, circleId) => ({
                ...acc,
                [circleId]: {
                  global: {
                    minApproveUnit: "percent",
                    maxRejectUnit: "percent",
                  },
                },
              }),
              {}
            ),
          }),
          ...(governance.proposals.DELETE_COMMON && {
            DELETE_COMMON: {
              global: {
                minApproveUnit: "percent",
                maxRejectUnit: "percent",
              },
            },
          }),
          ...(governance.proposals.CREATE_CIRCLE && {
            CREATE_CIRCLE: {
              global: {
                minApproveUnit: "percent",
                maxRejectUnit: "percent",
              },
            },
          }),
        },
      },
      { merge: true }
    );
    batches.push(batch);
  });

  return await Promise.all(batches.map((batch) => batch.commit()));
};

(async () => {
  await migration();
})();
