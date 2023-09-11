import { Timestamp } from "firebase-admin/firestore";
import { GovernanceCollection } from "./GovernanceCollection";
import { BaseEntity, Governance } from "../../shared/interfaces";
import { v4 } from "uuid";
import { DbOperationConfig, DbOperationType, setOperation } from "../../util";

export const create = async (
  governance: Omit<Governance, keyof BaseEntity>,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
): Promise<Governance> => {
  const id = v4();

  const governanceDoc: Governance = {
    id,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    ...governance,
  };

  await setOperation(dbConfig, GovernanceCollection.doc(id), governanceDoc, {
    merge: false,
  });

  return { ...governanceDoc, id };
};
