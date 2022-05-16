import * as functions from 'firebase-functions';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { PROPOSAL_TYPES } from '../../shared/enums/PROPOSAL_TYPES';
import { IProposal } from '../../shared/interfaces/proposals/IProposal';
import { forceCommonUpdatedAt } from '../../util/helpers/forceCommonUpdatedAt';
import { createSellerDraft } from '../../payments/business/payme/payOut/createSellerDraft';
import { countProposals } from '../business/proposals/updateCommonProposalCount';

export const onProposalCreated = functions.firestore
  .document(`/${COLLECTIONS.Proposals}/{id}`)
  .onCreate(async (proposalSnap) => {
    const proposal = proposalSnap.data() as IProposal;
    if (proposal.type === PROPOSAL_TYPES.FUNDING_REQUEST) {
      await countProposals(proposal.commonId, +1)
      await createSellerDraft(proposal.proposerId);
      await forceCommonUpdatedAt(proposal.commonId);
    }
  });
