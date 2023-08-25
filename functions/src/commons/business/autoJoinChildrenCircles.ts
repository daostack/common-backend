import { governanceDb } from "../../governance/db";
import { assignCircleToMemberAction } from "../../proposals/business";
import { db } from "../../settings";
import { assignCircleActionArgs } from "../../shared/schemas";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export async function autoJoinChildrenCircles(
  commonId: string,
  userId: string
) {
  const governance = await governanceDb.get({ commonId }, true);
  const commonMember = await CommonMembersSubcollectionDb.get(
    { userId, commonId },
    true
  );
  const circlesToAutoJoin = Object.values(governance.circles).filter(
    (circle) => circle.autoJoin && !commonMember.circleIds.includes(circle.id)
  );
  await Promise.all(
    circlesToAutoJoin.map(async (circle) => {
      const validatedPayload = await assignCircleActionArgs.validate({
        circleId: circle.id,
        commonId,
        userId,
      });
      try {
        await db.runTransaction(async (transaction) => {
          await assignCircleToMemberAction(validatedPayload, transaction);
        });
      } catch (err: any) {
        if (!err?.message?.includes?.("Already a common member")) {
          throw err;
        }
      }
    })
  );
}
