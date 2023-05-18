import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { PROPOSALS } from '../../shared/enums/governance/PROPOSALS';
import { countProposals } from '../business/proposals/updateCommonProposalCount';

export const onProposalDeleted = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
  .document(`/${COLLECTIONS.Proposals}/{id}`)
  .onDelete(async (proposalSnap) => {
    const proposal = proposalSnap.data() as Proposal;
    if (proposal.type !== PROPOSALS.MEMBER_ADMITTANCE) {
      await countProposals(proposal.data.args.commonId, -1)
    }
  });
