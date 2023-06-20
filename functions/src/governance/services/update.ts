import { governanceDb } from "../db";
import { Governance } from "../../shared/interfaces";
import { createEvent } from "../../util/db";
import { EVENT_TYPES } from "../../shared/enums";

export const update = async (
  change: Pick<Governance, "actions" | "circles" | "proposals">,
  governanceId: string,
  userId: string
) => {
  const updatedGovernance = await governanceDb.updateExisting(
    governanceId,
    change
  );
  await createEvent({
    type: EVENT_TYPES.COMMON_GOVERNANCE_UPDATED,
    objectId: governanceId,
    userId,
  });
  return updatedGovernance;
};
