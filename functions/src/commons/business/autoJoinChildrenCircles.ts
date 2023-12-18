import { governanceDb } from "../../governance/db";
import { assignCircleToMemberAction } from "../../proposals/business";
import { assignCircleActionArgs } from "../../shared/schemas";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../util";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { canAutoJoinCircle } from "./canAutoJoinCircle";

export async function autoJoinChildrenCircles(
  commonId: string,
  userId: string
) {
  const governance = await governanceDb.get({ commonId }, true);
  const commonMember = await CommonMembersSubcollectionDb.get(
    { userId, commonId },
    true
  );
  const circlesToAutoJoin: string[] = [];
  await Promise.all(
    Object.values(governance.circles).map(async (circle) => {
      if (commonMember.circleIds.includes(circle.id)) {
        return;
      }
      if (await canAutoJoinCircle({ userId, circle })) {
        circlesToAutoJoin.push(circle.id);
      }
    })
  );
  for (const circleId of circlesToAutoJoin) {
    const validatedPayload = await assignCircleActionArgs.validate({
      circleId,
      commonId,
      userId,
    });
    try {
      await runManagerTransaction(async (manager) => {
        const dbConfig: DbOperationConfig = {
          type: DbOperationType.TransactionManager,
          manager,
        };
        await assignCircleToMemberAction(validatedPayload, dbConfig);
      });
    } catch (err: any) {
      if (!err?.message?.includes?.("Already a common member")) {
        throw err;
      }
    }
  }
}
