// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import {
  DocumentSnapshot,
  QueryDocumentSnapshot,
} from "firebase-admin/firestore";
import { db } from "../settings";
import { COLLECTIONS, COMMON_STATE } from "../shared/enums";
import { Common } from "../shared/interfaces";
import { governanceDb } from "../governance/db";

const migration = async () => {
  const commonDocs = (
    await db
      .collection(COLLECTIONS.Commons)
      .where("state", "==", COMMON_STATE.ACTIVE)
      .get()
  ).docs as QueryDocumentSnapshot<Common>[];
  const rootCommonDocs = commonDocs.filter((doc) => !doc.data().directParent);
  const childrenByCommonId = new Map(
    commonDocs.map((doc) => [
      doc.id,
      commonDocs.filter(
        (childDoc) => childDoc.data().directParent?.commonId === doc.id
      ),
    ])
  );

  async function postOrderPopulateStreamCounts(
    commonDoc: DocumentSnapshot<Common>
  ) {
    const children = childrenByCommonId.get(commonDoc.id) || [];
    for (const child of children) {
      await postOrderPopulateStreamCounts(child);
    }
    const common = commonDoc.data();
    if (
      !common ||
      !common.directParent?.commonId ||
      !common.directParent?.circleId
    ) {
      return;
    }
    const parentGovernance = await governanceDb.get(
      { commonId: common.directParent.commonId },
      false
    );

    if (!parentGovernance) {
      return;
    }

    const circles = Object.values(parentGovernance.circles || {});
    const projectCircle = circles.find(
      (circle) => circle.id === common.directParent?.circleId
    );
    const maxCircleIndex = Math.max(
      ...Object.keys(parentGovernance.circles).map((key) => parseInt(key, 10))
    );
    if (!projectCircle) {
      const newCircleIndex = maxCircleIndex + 1;
      console.log({
        governanceId: parentGovernance.id,
        circleId: common.directParent.circleId,
        newCircleIndex,
      });
      await governanceDb.update(parentGovernance.id, {
        [`circles.${newCircleIndex}`]: {
          allowedActions: {},
          allowedProposals: {},
          autoJoin: true,
          hierarchy: null,
          id: common.directParent.circleId,
          name: common.name,
          type: "project",
        },
      });
    }
  }

  for (const rootCommonDoc of rootCommonDocs) {
    await postOrderPopulateStreamCounts(rootCommonDoc);
  }
};

(async () => await migration())();
