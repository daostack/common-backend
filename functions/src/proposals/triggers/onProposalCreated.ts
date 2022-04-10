import * as functions from 'firebase-functions';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { PROPOSAL_TYPES } from '../../shared/enums/PROPOSAL_TYPES';
import { IProposal } from '../../shared/interfaces/proposals/IProposal';
import { createSellerDraft } from '../../payments/business/payme/payOut/createSellerDraft';

export const onProposalCreated = functions.firestore
  .document(`/${COLLECTIONS.Proposals}/{id}`)
  .onCreate(async (proposalSnap) => {
    const proposal = proposalSnap.data() as IProposal;

    if (proposal.type === PROPOSAL_TYPES.FUNDING_REQUEST) {
      await createSellerDraft(proposal.proposerId);
    }
  });
