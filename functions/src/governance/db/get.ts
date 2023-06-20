import { ArgumentError, CommonError } from "../../util/errors";
import { GovernanceCollection } from "./GovernanceCollection";
import { Governance } from "../../shared/interfaces";
import { Transaction } from "firebase-admin/firestore";

interface Query {
  governanceId?: string;
  commonId?: string;
}

async function get(payload: Query, throws: true): Promise<Governance | never>;
async function get(
  payload: Query,
  throws: false
): Promise<Governance | undefined>;
async function get(payload: Query, throws: boolean) {
  const { governanceId, commonId } = payload;

  if (!governanceId && !commonId)
    throw new ArgumentError("No arguemnts (get governance)");

  let governance;

  if (governanceId)
    governance = (await GovernanceCollection.doc(governanceId).get())?.data();
  else
    governance = (
      await GovernanceCollection.where("commonId", "==", commonId).get()
    ).docs[0]?.data();

  if (throws === true) {
    if (governance) return governance as Governance;
    else throw new CommonError("Governance not found", payload);
  }

  return governance;
}

interface TransactionalQuery extends Query {
  transaction: Transaction;
}

async function getGovernanceTransactional(
  payload: TransactionalQuery,
  throws: true
): Promise<Governance | never>;
async function getGovernanceTransactional(
  payload: TransactionalQuery,
  throws: false
): Promise<Governance | undefined>;
async function getGovernanceTransactional(
  payload: TransactionalQuery,
  throws: boolean
) {
  const { governanceId, commonId, transaction } = payload;

  if ((!governanceId && !commonId) || !transaction)
    throw new ArgumentError("No arguemnts (get governance transactional)");

  let governance;

  if (governanceId)
    governance = (
      await transaction.get(GovernanceCollection.doc(governanceId))
    )?.data();
  else
    governance = (
      await transaction.get(
        GovernanceCollection.where("commonId", "==", commonId)
      )
    ).docs[0]?.data();

  if (throws === true) {
    if (governance) return governance as Governance;
    else throw new CommonError("Governance not found", payload);
  }

  return governance;
}

export { get, getGovernanceTransactional };
