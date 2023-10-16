import { Timestamp, UpdateData } from "firebase-admin/firestore";

import { Governance } from "../../shared/interfaces";
import { GovernanceCollection } from "./GovernanceCollection";
import {
  DbOperationConfig,
  DbOperationType,
  updateOperation,
} from "../../util";

export type UpdatableExistingGovernanceFields = Partial<
  Omit<Governance, "commonId" | "createdAt" | "id">
>;
export const updateExistingGovernance = async (
  governanceId: string,
  governanceUpdate: UpdatableExistingGovernanceFields,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  const governanceDoc = { ...governanceUpdate, updatedAt: Timestamp.now() };

  await updateOperation(
    dbConfig,
    GovernanceCollection.doc(governanceId),
    governanceDoc as UpdateData<Governance>
  );

  return governanceDoc;
};
