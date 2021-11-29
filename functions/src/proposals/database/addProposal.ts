import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;
import { v4 } from 'uuid';

import { IProposalEntity, SharedOmit } from 'types';

import { BaseEntity } from '../../shared/types/BaseEntity';

import { ProposalsCollection } from './index';


type OmittedProperties = 'votes' | 'state' | 'paymentState' | 'votesFor' | 'votesAgainst';

/**
 * Prepares the passed proposal for saving and saves it. Please note that
 * there is *no* validation being done here
 *
 * @param proposal - the proposal to be saved
 */
export const addProposal = async (proposal: SharedOmit<IProposalEntity, BaseEntity | OmittedProperties>): Promise<IProposalEntity> => {
  const proposalDoc: IProposalEntity = {
    id: v4(),

    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),

    votes: [],
    votesFor: 0,
    votesAgainst: 0,

    state: 'countdown',
    ...(proposal.type === 'fundingRequest' && {
      paymentState: 'notRelevant',
    }),

    ...(proposal as IProposalEntity)
  };

  if(process.env.NODE_ENV === 'test') {
    proposalDoc['testCreated'] = true;
  }

  await ProposalsCollection
    .doc(proposalDoc.id)
    .set(proposalDoc);

  return proposalDoc;
};