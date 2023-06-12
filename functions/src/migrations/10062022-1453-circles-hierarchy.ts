// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

import { generateCirclesDataForCommonMember } from "../commons/business/generateCirclesDataForCommonMember";
import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { CommonMember } from "../shared/interfaces";
// import { Circle } from "../shared/interfaces";
import { circleIndexGuard } from "../util/circleIndexGuard";

const migration = async () => {
  const governances = (await db.collection(COLLECTIONS.Governance).get()).docs;

  await Promise.all(
    governances.map(async (gov) => {
      const batch = db.batch();

      const govData = gov.data();

      const commonMembers = await db
        .collection(COLLECTIONS.Commons)
        .doc(govData.id)
        .collection(SUBCOLLECTIONS.Members)
        .get();

      // first run this snippet without the second
      // Object.keys(govData.circles).map(async (index) => {
      //     const hierarchy: Circle['hierarchy'] = {
      //         tier: Number(index) * 10,
      //         exclusions: []
      //     }

      //     batch.set(gov.ref, {
      //         circles: {
      //             [index]: { hierarchy }
      //         }
      //     }, { merge: true })
      // })

      // seconds this snippet without the first
      commonMembers.forEach((commonMember) => {
        const commonMemberData = commonMember.data() as CommonMember;

        const commonMemberCircleIndexes = [
          ...Object.keys(commonMemberData.circles.map).map(circleIndexGuard),
        ];

        const circleData = generateCirclesDataForCommonMember(
          govData.circles,
          commonMemberCircleIndexes
        );

        batch.set(
          commonMember.ref,
          { ...commonMemberData, ...circleData },
          { merge: false }
        );
      });

      await batch.commit();
    })
  );
};

(async () => {
  await migration();
})();
