import { governanceDb } from "../../governance/db";
import { Circle } from "../../shared/interfaces";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export async function canAutoJoinCircle({
  userId,
  circle,
}: {
  userId: string;
  circle: Circle;
}): Promise<boolean> {
  if (circle.accessLevel === "public") {
    return true;
  }
  if (circle.accessLevel === "open") {
    return circle.autoJoin || false;
  } else if (circle.accessLevel === "inherit") {
    const inheritGovernance = await governanceDb.get(
      { governanceId: circle.inheritFrom.governanceId },
      false
    );
    if (!inheritGovernance) {
      return false;
    }
    const inheritCommonMember = await CommonMembersSubcollectionDb.get(
      { userId, commonId: inheritGovernance.commonId },
      false
    );
    if (!inheritCommonMember) {
      return false;
    }
    if (inheritCommonMember.circleIds.includes(circle.id)) {
      return true;
    }
  }
  return false;
}
