import * as functions from 'firebase-functions';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { forceCommonUpdatedAt } from '../../util/helpers/forceCommonUpdatedAt';
import { createSellerDraft } from '../../payments/business/payme/payOut/createSellerDraft';
import { IProposal } from '../../shared/interfaces/IProposal';

export const onProposalCreated = functions.firestore
  .document(`/${COLLECTIONS.Proposals}/{id}`)
  .onCreate(async (proposalSnap) => {
    const proposal = proposalSnap.data() as IProposal;

    await createSellerDraft(proposal.proposerId);

    await forceCommonUpdatedAt(proposal.commonId);
  });
