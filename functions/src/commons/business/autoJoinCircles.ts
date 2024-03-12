import { assignCirclesToMemberActionInternal } from "../../proposals/business";
import { CommonMember, Governance } from "../../shared/interfaces";
import { TransactionManagerOperationConfig } from "../../util";
import { canAutoJoinCircle } from "./canAutoJoinCircle";

export async function autoJoinCircles(
  {
    governance,
    commonMember,
  }: {
    governance: Governance;
    commonMember: CommonMember;
  },
  dbConfig: TransactionManagerOperationConfig
) {
  const circlesToAutoJoin: string[] = [];
  await Promise.all(
    Object.values(governance.circles).map(async (circle) => {
      if (commonMember.circleIds.includes(circle.id)) {
        return;
      }
      if (await canAutoJoinCircle({ userId: commonMember.userId, circle })) {
        circlesToAutoJoin.push(circle.id);
      }
    })
  );
  await assignCirclesToMemberActionInternal(
    {
      commonId: governance.commonId,
      governance,
      member: commonMember,
      circleIds: circlesToAutoJoin,
    },
    dbConfig
  );
}
