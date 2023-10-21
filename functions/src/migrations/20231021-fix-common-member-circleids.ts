import { generateCirclesDataForCommonMember } from "../commons/business/generateCirclesDataForCommonMember";
import { CommonMembersSubcollectionDb } from "../commons/db/commonMembers";
import { governanceDb } from "../governance/db";
import { db } from "../settings";
import { SUBCOLLECTIONS } from "../shared/enums";
import { CommonMember } from "../shared/interfaces";
import { userDb } from "../users/db";
import { DbOperationType } from "../util";

async function main() {
  const userIds = (await userDb.getMany({})).map((x) => x.uid);
  await Promise.all(
    userIds.map(async (userId) => {
      const commonMemberships = await db
        .collectionGroup(SUBCOLLECTIONS.Members)
        .where("userId", "==", userId)
        .get()
        .then((x) =>
          x.docs.map(
            (x) =>
              [
                x.ref.parent.path.split("/")[1],
                x.data() as CommonMember,
              ] as const
          )
        );
      await Promise.all(
        commonMemberships.map(async ([commonId, commonMember]) => {
          const governance = await governanceDb.get({ commonId }, false);
          if (!governance) {
            return;
          }
          try {
            generateCirclesDataForCommonMember(
              governance.circles,
              commonMember.circleIds
            );
          } catch (err: any) {
            const existingCircleIds = new Set(
              Object.values(governance.circles).map((x) => x.id)
            );
            const commonMemberCircleIds = new Set(commonMember.circleIds);
            const newCommonMemberCircleIds = [...commonMemberCircleIds].filter(
              (x) => existingCircleIds.has(x)
            );
            await CommonMembersSubcollectionDb.update(
              {
                commonMemberId: commonMember.id,
                commonId,
                update: { circleIds: [...newCommonMemberCircleIds] },
              },
              { type: DbOperationType.NonAtomic }
            );
            console.log(
              "Fixed commonMember",
              commonMember.id,
              "in common",
              commonId
            );
          }
        })
      );
    })
  );
}

main();
