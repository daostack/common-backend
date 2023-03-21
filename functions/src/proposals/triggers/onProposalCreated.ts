import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../../shared/configs/RUNTIME_OPTIONS';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { createSellerDraft } from '../../payments/business/payme/payOut/createSellerDraft';
import { PROPOSALS, PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { countProposals } from '../business/proposals/updateCommonProposalCount';
import { MemberAdmittance } from '../../shared/interfaces/governance/proposals/MemberAdmittance';
import { finalizeVotingProposal } from '../business';
import { FundsAllocation } from '../../shared/interfaces/governance/proposals/FundsAllocation';

export const onProposalCreated = functions.region(...regions).runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).firestore
  .document(`/${COLLECTIONS.Proposals}/{id}`)
  .onCreate(async (proposalSnap) => {
    const proposal = proposalSnap.data() as Proposal;

    if (proposal.type !== PROPOSALS.MEMBER_ADMITTANCE) { await countProposals(proposal.data.args.commonId, +1) }

    if (proposal.type === PROPOSALS.FUNDS_ALLOCATION) {
      const { data: { args: { amount } } } = proposal as FundsAllocation
      if (amount.amount > 0) await createSellerDraft(proposal.data.args.proposerId);
    }
    if (proposal.type === PROPOSALS.MEMBER_ADMITTANCE) {
      const { global: { votingDuration, discussionDuration, quorum } } = proposal as MemberAdmittance;

      if (votingDuration === 0 && discussionDuration === 0 && quorum === 0) {
        await finalizeVotingProposal(proposal, PROPOSAL_STATE.PASSED)
      }
    }
  });
