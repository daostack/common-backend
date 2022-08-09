import * as functions from 'firebase-functions';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { createSellerDraft } from '../../payments/business/payme/payOut/createSellerDraft';
import { PROPOSALS, PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { countProposals } from '../business/proposals/updateCommonProposalCount';
import { MemberAdmittance } from '../../shared/interfaces/governance/proposals/MemberAdmittance';
import { finalizeVotingProposal } from '../business';

export const onProposalCreated = functions.firestore
  .document(`/${COLLECTIONS.Proposals}/{id}`)
  .onCreate(async (proposalSnap) => {
    const proposal = proposalSnap.data() as Proposal;

    if (proposal.type !== PROPOSALS.MEMBER_ADMITTANCE) { await countProposals(proposal.data.args.commonId, +1) }

    if (proposal.type === PROPOSALS.FUNDS_ALLOCATION) { await createSellerDraft(proposal.data.args.proposerId) }

    if (proposal.type === PROPOSALS.MEMBER_ADMITTANCE) {
      const { global: { votingDuration, discussionDuration, quorum } } = proposal as MemberAdmittance;

      if (votingDuration === 0 && discussionDuration === 0 && quorum === 0) {
        await finalizeVotingProposal(proposal, PROPOSAL_STATE.PASSED)
      }
    }
  });
