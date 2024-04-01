import { governanceDb } from "../db";
import { Governance } from "../../shared/interfaces";
import { DbOperationConfig, createEvent } from "../../util/db";
import { EVENT_TYPES } from "../../shared/enums";

export const update = async (
  change: Pick<Governance, "actions" | "circles" | "proposals">,
  governanceId: string,
  userId: string,
  dbConfig?: DbOperationConfig
) => {
  const updatedGovernance = await governanceDb.update(
    governanceId,
    change,
    dbConfig
  );
  await createEvent(
    {
      type: EVENT_TYPES.COMMON_GOVERNANCE_UPDATED,
      objectId: governanceId,
      userId,
    },
    dbConfig
  );
  return updatedGovernance;
};
