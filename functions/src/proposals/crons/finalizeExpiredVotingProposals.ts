import * as functions from "firebase-functions";
import { PROPOSAL_STATE } from "../../shared/enums";
import { Proposal, CalculatedVotes } from "../../shared/interfaces";
import { proposalsDb } from "../db/proposals";
import { ProposalsCollection } from "../db/proposals/ProposalsCollection";
import { genericWhere } from "../../util/db";
import { isExpired, finalizeVotingProposal, processVote } from "../business";
import { calculateFinalState } from "../business/proposals/calculateFinalState";
import { votesSubcollectionDb } from "../db/votes";
import { calculateTotalMembersWithVotingRights } from "../business/proposals/calculateTotalMembersWithVotingRights";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { generateCirclesDataForCommonMember } from "../../commons/business/generateCirclesDataForCommonMember";
import { governanceDb } from "../../governance/db";

export const finalizeExpiredVotingProposalsCb = async () => {
  const proposals = await genericWhere<Proposal>(ProposalsCollection, {
    state: PROPOSAL_STATE.VOTING,
  });

  await Promise.all(
    proposals.map(async (proposal) => {
      try {
        if (await isExpired(proposal, PROPOSAL_STATE.VOTING)) {
          const governance = await governanceDb.get(
            { commonId: proposal.data.args.commonId },
            true
          );

          const votes = await votesSubcollectionDb.getMany(
            { proposalId: proposal.id },
            false
          );

          const totalMembersWithVotingRight =
            await calculateTotalMembersWithVotingRights(
              proposal,
              proposal.data.args.commonId
            );

          let safeCalculatedVotes = {
            circles: {},
            weightedApproved: 0,
            weightedAbstained: 0,
            weightedRejected: 0,
            total: 0,
            abstained: 0,
            approved: 0,
            rejected: 0,
            totalMembersWithVotingRight,
            notVoted: 0,
          };

          const votedMembers = new Set();
          const notVotedMembers = new Set();

          for await (const vote of votes) {
            if (!vote.outcome) return;
            const commonMember = await CommonMembersSubcollectionDb.get(
              { userId: vote.voterId, commonId: proposal.data.args.commonId },
              true
            );
            votedMembers.add(vote.voterId);

            const circlesData = generateCirclesDataForCommonMember(
              governance.circles,
              commonMember.circleIds
            );

            safeCalculatedVotes = processVote({
              commonMemberCircles: circlesData.circles.bin,
              proposalWeights: proposal.global.weights,
              proposalVotes: safeCalculatedVotes,
              voteOutcome: vote.outcome,
            }) as CalculatedVotes;
          }

          const finalState = calculateFinalState({
            votes: safeCalculatedVotes,
            global: proposal.global,
          });

          const allMembers = await CommonMembersSubcollectionDb.getMany(
            { commonId: proposal.data.args.commonId },
            true
          );

          await Promise.all(
            allMembers.map(async (member) => {
              const circlesData = generateCirclesDataForCommonMember(
                governance.circles,
                member.circleIds
              );

              if (
                proposal.global.weights.find(
                  ({ circles }) => circlesData.circles.bin & circles.bin
                )
              ) {
                if (votedMembers.has(member.userId)) return;
                else {
                  notVotedMembers.add(member.userId);
                  await votesSubcollectionDb.add({
                    vote: {
                      outcome: null,
                      voterId: member.userId,
                      commonId: proposal.data.args.commonId,
                      proposalId: proposal.id,
                    },
                  });
                }
              }
            })
          );

          safeCalculatedVotes.notVoted = notVotedMembers.size;

          await proposalsDb.update(proposal.id, { votes: safeCalculatedVotes });

          logger.info(
            `Finalizing expired proposal with ID: ${proposal.id} as ${finalState}`,
            { proposal }
          );

          return await finalizeVotingProposal(
            { ...proposal, votes: safeCalculatedVotes },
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

export const finalizeExpiredVotingProposals = functions.pubsub
  .schedule("*/1 * * * *") // every 1 min
  .onRun(finalizeExpiredVotingProposalsCb);
