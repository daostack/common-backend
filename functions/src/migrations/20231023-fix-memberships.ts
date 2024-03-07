// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { addCommonMember } from "../commons/business";
import { commonsDb } from "../commons/db/common";
import { CommonMembersSubcollectionDb } from "../commons/db/commonMembers";
import { governanceDb } from "../governance/db";
import { db } from "../settings";
import { COMMON_STATE, SUBCOLLECTIONS } from "../shared/enums";
import { Common, CommonMember } from "../shared/interfaces";
import { DbOperationType } from "../util";

const migration = async () => {
  const membershipDocs = (
    await db.collectionGroup(SUBCOLLECTIONS.Members).get()
  ).docs;

  const commonToJoinUserMap = new Map<string, Map<string, Set<string>>>();

  await Promise.all(
    membershipDocs.map(async (membershipDoc) => {
      const member = membershipDoc.data() as CommonMember;
      if (!membershipDoc.ref.parent.parent) {
        return;
      }
      const common = (
        await membershipDoc.ref.parent.parent.get()
      ).data() as Common;
      if (!common.directParent || common.state !== COMMON_STATE.ACTIVE) {
        return;
      }
      const parentMember = await CommonMembersSubcollectionDb.get(
        { userId: member.userId, commonId: common.directParent.commonId },
        false
      );

      if (
        parentMember &&
        parentMember.circleIds.includes(common.directParent.circleId)
      ) {
        return;
      }

      const userMap = commonToJoinUserMap.get(member.userId) || new Map();
      const commonToJoinSet =
        userMap.get(common.directParent.commonId) || new Set();
      commonToJoinSet.add(common.directParent.circleId);
      userMap.set(common.directParent.commonId, commonToJoinSet);
      commonToJoinUserMap.set(member.userId, userMap);
    })
  );

  await Promise.all(
    [...commonToJoinUserMap.entries()].map(async ([userId, userMap]) => {
      await Promise.all(
        [...userMap.entries()].map(async ([commonId, circleIds]) => {
          const commonMember = await CommonMembersSubcollectionDb.get(
            { userId, commonId },
            false
          );
          if (!commonMember) {
            const common = await commonsDb.get(commonId, true);
            const governance = await governanceDb.get(
              { governanceId: common.governanceId! },
              true
            );
            console.log(`adding ${userId} to ${commonId}`);
            await addCommonMember(
              common,
              governance,
              userId,
              [...circleIds],
              true
            );
          } else {
            console.log(`adding circles to ${userId} in ${commonId}`);
            await CommonMembersSubcollectionDb.update(
              {
                commonMemberId: commonMember.id,
                commonId,
                update: {
                  circleIds: [
                    ...new Set([...commonMember.circleIds, ...circleIds]),
                  ],
                },
              },
              { type: DbOperationType.NonAtomic }
            );
          }
        })
      );
    })
  );
};

(async () => await migration())();
