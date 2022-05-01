import * as functions from 'firebase-functions';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { IProposal } from '../../shared/interfaces/proposals/IProposal';
import { countProposals } from './updateCommonProposalCount';

export const onProposalDeleted = functions.firestore
  .document(`/${COLLECTIONS.Proposals}/{id}`)
  .onDelete(async (proposalSnap) => {
    const proposal = proposalSnap.data() as IProposal;
    await countProposals(proposal.commonId, -1)
  });
