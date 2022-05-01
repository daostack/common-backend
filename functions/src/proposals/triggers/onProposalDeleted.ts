import * as functions from 'firebase-functions';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { countProposals } from './updateCommonProposalCount';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { PROPOSALS } from '../../shared/enums/governance/PROPOSALS';

export const onProposalDeleted = functions.firestore
  .document(`/${COLLECTIONS.Proposals}/{id}`)
  .onDelete(async (proposalSnap) => {
    const proposal = proposalSnap.data() as Proposal;
    if (proposal.type === PROPOSALS.FUNDS_ALLOCATION) {
      await countProposals(proposal.data.args.commonId, -1)
    }
  });
