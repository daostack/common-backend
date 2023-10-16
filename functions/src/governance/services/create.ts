import { Governance, BaseEntity } from "../../shared/interfaces";
import { governanceDb } from "../db";
import { commonsDb } from "../../commons/db/common";
import { CommonError } from "../../util";

export const create = async (
  governance: Omit<Governance, keyof BaseEntity>
) => {
  let createdGovernance: Governance;
  try {
    createdGovernance = await governanceDb.create(governance);
  } catch (e) {
    throw new CommonError("Could not create governance", e);
  }

  await commonsDb.update(
    { governanceId: createdGovernance.id },
    governance.commonId
  );

  return createdGovernance;
};
