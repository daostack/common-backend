import * as functions from 'firebase-functions';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { IProposal } from '../../shared/interfaces/proposals/IProposal';
import { countProposals } from '../business/proposals/updateCommonProposalCount';
import { PROPOSAL_TYPES } from '../../shared/enums/PROPOSAL_TYPES';

export const onProposalDeleted = functions.firestore
  .document(`/${COLLECTIONS.Proposals}/{id}`)
  .onDelete(async (proposalSnap) => {
    const proposal = proposalSnap.data() as IProposal;
    if (proposal.type === PROPOSAL_TYPES.FUNDING_REQUEST) {
      await countProposals(proposal.commonId, -1)
    }
  });
