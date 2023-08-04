import * as functions from "firebase-functions";
import { PROPOSAL_STATE } from "../../shared/enums";
import { Proposal } from "../../shared/interfaces";
import { proposalsDb } from "../db/proposals";
import { ProposalsCollection } from "../db/proposals/ProposalsCollection";
import { genericWhere } from "../../util/db";
import { isExpired, finalizeVotingProposal } from "../business";
import { calculateFinalState } from "../business/proposals/calculateFinalState";
import { votesSubcollectionDb } from "../db/votes";
import { calculateProposalVotes } from "../business/proposals/calculateVotes";
import { canBeImmediatelyResolved } from "../business/proposals/canBeImmediatelyResolved";
import { Timestamp } from "firebase-admin/firestore";
import { env } from "../../shared/configs";

export const finalizeExpiredVotingProposalsCb = async () => {
  const proposals = await genericWhere<Proposal>(ProposalsCollection, {
    state: PROPOSAL_STATE.VOTING,
  });

  await Promise.all(
    proposals.map(async (proposal) => {
      const [hasExpired, canBeResolved] = await Promise.all([
        isExpired(proposal, PROPOSAL_STATE.VOTING),
        canBeImmediatelyResolved(proposal),
      ]);
      try {
        if (hasExpired || canBeResolved) {
          const { votes, notVotedMembers } = await calculateProposalVotes(
            proposal
          );

          await Promise.all(
            [...notVotedMembers.values()].map(async (userId) => {
              await votesSubcollectionDb.add({
                vote: {
                  outcome: null,
                  voterId: userId,
                  commonId: proposal.data.args.commonId,
                  proposalId: proposal.id,
                },
              });
            })
          );

          const finalState = calculateFinalState({
            votes,
            global: proposal.global,
          });

          const now = Timestamp.now();
          const votingExpiresOnMs = proposal.data.votingExpiresOn?.toMillis();
          await proposalsDb.update(proposal.id, {
            votes,
            ...(canBeResolved &&
              (votingExpiresOnMs === undefined ||
                now.toMillis() < votingExpiresOnMs) && {
                data: {
                  votingExpiresOn: now,
                },
              }),
          });

          logger.info(
            `Finalizing expired proposal with ID: ${proposal.id} as ${finalState}`,
            { proposal }
          );

          return await finalizeVotingProposal(
            { ...proposal, votes },
            finalState
          );
        }
      } catch (e) {
        logger.error("An error occured on proposal voting finalization", {
          proposal,
          error: e,
        });
      }
    })
  );
};

export const finalizeExpiredVotingProposals = functions
  .region(...env.functions.defaultRegion)
  .pubsub.schedule("*/1 * * * *") // every 1 min
  .onRun(finalizeExpiredVotingProposalsCb);
