import { generateCirclesDataForCommonMember } from "../commons/business/generateCirclesDataForCommonMember";
import { governanceDb } from "../governance/db";
import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { CommonMember } from "../shared/interfaces";

async function main() {
  const commonMemberships = await db
    .collectionGroup(SUBCOLLECTIONS.Members)
    .get()
    .then((x) =>
      x.docs.map(
        (x) =>
          [x.ref.parent.path.split("/")[1], x.data() as CommonMember] as const
      )
    );
  await Promise.all(
    commonMemberships.map(async ([commonId, commonMember]) => {
      const governance = await governanceDb.get({ commonId }, false);
      if (!governance) {
        return;
      }

      const { circles } = generateCirclesDataForCommonMember(
        governance.circles,
        commonMember.circleIds
      );

      const generatedCircleIdSet = new Set(Object.values(circles.map));
      const memberCircleIdSet = new Set(commonMember.circleIds);

      // Find circles that are in generated but not in member
      const circlesToAdd = Array.from(generatedCircleIdSet).filter(
        (circleId) => !memberCircleIdSet.has(circleId)
      );

      if (circlesToAdd.length > 0) {
        console.log(
          `Adding circles ${circlesToAdd} to common member ${commonId} ${commonMember.id}`
        );
        for (const circleId of circlesToAdd) {
          memberCircleIdSet.add(circleId);
        }
        await db
          .collection(COLLECTIONS.Commons)
          .doc(commonId)
          .collection(SUBCOLLECTIONS.Members)
          .doc(commonMember.id)
          .update({
            circleIds: [...memberCircleIdSet],
          });
      }
    })
  );
}

main();
