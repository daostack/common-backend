import admin, { firestore } from 'firebase-admin';
import Transaction = admin.firestore.Transaction;

import { IProposal } from '../../shared/interfaces/IProposal';
import { Nullable } from '../../shared/types/Nullable';
import { WithRequired } from '../../shared/types/WithRequired';
import { IdentifiablePartialProposal } from '../../shared/types/IdentifiablePartialProposal';
import { NotFoundError } from '../../util/errors';
import { ProposalsCollection } from './index';

/**
 * Updates the proposal in the backing store
 *
 * @param proposal - The updated proposal
 */
export const updateProposal = async (proposal: WithRequired<IProposal, 'id'> | IProposal): Promise<WithRequired<IProposal, 'id'>> => {
  const isProposalExists = !!((await ProposalsCollection
    .doc(proposal.id)
    .get()).data() as Nullable<IProposal>);

  if(!isProposalExists) throw new NotFoundError(proposal.id, 'proposal');

  const proposalDoc = {
    ...proposal,

    updatedAt: firestore.Timestamp.now(),
  };

  await ProposalsCollection
    .doc(proposalDoc.id)
    .update(proposalDoc);

  return proposalDoc;
};

/**
 * Updates the proposal in the scope of transaction
 *
 * @param transaction - The transactional scope
 * @param proposal - The updated proposal properties (must have the ID)
 */
export const updateProposalTransactional = async (transaction: Transaction, proposal: IdentifiablePartialProposal): Promise<IdentifiablePartialProposal> => {
  const updatedProposal = {
    ...proposal,
    updatedAt: firestore.Timestamp.now(),
  };

  await transaction.update(ProposalsCollection.doc(proposal.id), proposal);

  return updatedProposal;
};
