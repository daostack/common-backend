import * as functions from "firebase-functions";
import { RUNTIME_OPTIONS, env } from "../../shared/configs";
import { COLLECTIONS, PROPOSALS, PROPOSAL_STATE } from "../../shared/enums";
import {
  Proposal,
  MemberAdmittance,
  FundsAllocation,
} from "../../shared/interfaces";
import { createSellerDraft } from "../../payments/business/payme/payOut/createSellerDraft";
import { countProposals } from "../business/proposals/updateCommonProposalCount";
import { finalizeVotingProposal } from "../business";
import { setFollowForEligableVoters } from "../business/proposals/setFollowForEligableVoters";
import { runTriggerMiddlewares } from "../../util";

export const onProposalCreated = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.Proposals}/{id}`)
  .onCreate((proposalSnap) =>
    runTriggerMiddlewares(async () => {
      const proposal = proposalSnap.data() as Proposal;

      if (proposal.type !== PROPOSALS.MEMBER_ADMITTANCE) {
        await countProposals(proposal.data.args.commonId, +1);
      }

      if (proposal.type === PROPOSALS.FUNDS_ALLOCATION) {
        const {
          data: {
            args: { amount },
          },
        } = proposal as FundsAllocation;
        if (amount.amount > 0)
          await createSellerDraft(proposal.data.args.proposerId);
      }
      if (proposal.type === PROPOSALS.MEMBER_ADMITTANCE) {
        const {
          global: { votingDuration, discussionDuration, quorum },
        } = proposal as MemberAdmittance;

        if (votingDuration === 0 && discussionDuration === 0 && quorum === 0) {
          await finalizeVotingProposal(proposal, PROPOSAL_STATE.PASSED);
        } else {
          await setFollowForEligableVoters(proposal);
        }
      }
    })
  );
