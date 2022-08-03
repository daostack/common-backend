import * as functions from 'firebase-functions';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { createSellerDraft } from '../../payments/business/payme/payOut/createSellerDraft';
import { PROPOSALS } from '../../shared/enums/governance/PROPOSALS';
import { countProposals } from '../business/proposals/updateCommonProposalCount';

export const onProposalCreated = functions.firestore
  .document(`/${COLLECTIONS.Proposals}/{id}`)
  .onCreate(async (proposalSnap) => {
    const proposal = proposalSnap.data() as Proposal;

    if (proposal.type !== PROPOSALS.MEMBER_ADMITTANCE) { await countProposals(proposal.data.args.commonId, +1) }

    if (proposal.type === PROPOSALS.FUNDS_ALLOCATION) { await createSellerDraft(proposal.data.args.proposerId) }
  });
