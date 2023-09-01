import { Timestamp, Transaction } from "firebase-admin/firestore";

import { Proposal } from "../../../shared/interfaces";
import { getProposal } from "./get";
import { ProposalsCollection } from "./ProposalsCollection";
import { RecursivePartial } from "../../../shared/utils";

type UpdatableProposalFields = RecursivePartial<
  Pick<
    Proposal,
    | "data"
    | "votes"
    | "state"
    | "data"
    | "approvalDate"
    | "updatedAt"
    | "deleted"
  >
>;

export const updateProposal = async (
  proposalId: string,
  proposalUpdate: UpdatableProposalFields
) => {
  await getProposal(proposalId, true);

  const proposalDoc = { ...proposalUpdate, updatedAt: Timestamp.now() };

  await ProposalsCollection.doc(proposalId).set(proposalDoc as Proposal, {
    merge: true,
  });

  return proposalDoc;
};

/**
 * Updates the proposal in the scope of transaction
 */
export const updateProposalTransactional = async (
  transaction: Transaction,
  proposalId: string,
  proposalUpdate: UpdatableProposalFields
) => {
  const proposalDoc = {
    ...proposalUpdate,
    updatedAt: Timestamp.now(),
  };

  transaction.set<Proposal>(
    ProposalsCollection.doc(proposalId),
    proposalDoc as Proposal,
    { merge: true }
  );

  return proposalDoc;
};
