import { Governance, BaseEntity } from "../../shared/interfaces";
import { governanceDb } from "../db";
import { commonsDb } from "../../commons/db/common";
import { CommonError, DbOperationConfig, DbOperationType } from "../../util";

export const create = async (
  governance: Omit<Governance, keyof BaseEntity>,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  let createdGovernance: Governance;
  try {
    createdGovernance = await governanceDb.create(governance, dbConfig);
  } catch (e) {
    throw new CommonError("Could not create governance", e);
  }

  await commonsDb.update(
    { governanceId: createdGovernance.id },
    governance.commonId,
    true,
    dbConfig
  );

  return createdGovernance;
};
