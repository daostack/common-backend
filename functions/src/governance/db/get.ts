import { ArgumentError, CommonError } from "../../util/errors";
import { GovernanceCollection } from "./GovernanceCollection";
import { Governance } from "../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  getOperation,
  whereOperation,
} from "../../util";

interface Query {
  governanceId?: string;
  commonId?: string;
}

async function get(
  payload: Query,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<Governance | never>;
async function get(
  payload: Query,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<Governance | undefined>;
async function get(
  payload: Query,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  const { governanceId, commonId } = payload;

  if (!governanceId && !commonId)
    throw new ArgumentError("No arguemnts (get governance)");

  let governance: Governance | undefined;

  if (governanceId) {
    const docSnap = await getOperation(
      dbConfig,
      GovernanceCollection.doc(governanceId)
    );
    governance = docSnap.data();
  } else {
    const querySnapshot = await whereOperation(
      dbConfig,
      GovernanceCollection.where("commonId", "==", commonId)
    );
    governance = querySnapshot.docs[0]?.data();
  }

  if (throws === true) {
    if (governance) return governance as Governance;
    else throw new CommonError("Governance not found", payload);
  }

  return governance;
}

export { get };
