import { Timestamp, UpdateData } from "firebase-admin/firestore";

import { Proposal } from "../../../shared/interfaces";
import { ProposalsCollection } from "./ProposalsCollection";
import {
  DbOperationConfig,
  DbOperationType,
  updateOperation,
} from "../../../util";

export type UpdatableProposalFields = UpdateData<
  Pick<
    Proposal,
    | "data"
    | "votes"
    | "state"
    | "approvalDate"
    | "updatedAt"
    | "deleted"
    | "moderation"
  >
>;

export const updateProposal = async (
  proposalId: string,
  proposalUpdate: UpdatableProposalFields,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  const proposalDoc = { ...proposalUpdate, updatedAt: Timestamp.now() };

  await updateOperation(
    dbConfig,
    ProposalsCollection.doc(proposalId),
    proposalDoc
  );

  return proposalDoc;
};
