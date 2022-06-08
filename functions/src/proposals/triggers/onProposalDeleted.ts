import * as functions from 'firebase-functions';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { PROPOSALS } from '../../shared/enums/governance/PROPOSALS';
import { countProposals } from '../business/proposals/updateCommonProposalCount';

export const onProposalDeleted = functions.firestore
  .document(`/${COLLECTIONS.Proposals}/{id}`)
  .onDelete(async (proposalSnap) => {
    const proposal = proposalSnap.data() as Proposal;
    if (proposal.type !== PROPOSALS.MEMBER_ADMITTANCE) {
      await countProposals(proposal.data.args.commonId, -1)
    }
  });
