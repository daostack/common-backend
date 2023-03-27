import {  } from "src/shared/interfaces/governance/proposals/BaseProposal";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { governanceDb } from "../../../governance/db";
import { proposalsDb } from "../../db/proposals";
import { votesSubcollectionDb } from "../../db/votes";
import { PROPOSAL_STATE, CalculatedVotes } from "../../../shared";

import { processVote } from "../votes/processVote";
import { calculateFinalState } from "./calculateFinalState";
import { calculateTotalMembersWithVotingRights } from "./calculateTotalMembersWithVotingRights";
import { finalizeVotingProposal } from "./finalizeVotingProposal";
import { isExpired } from "./isExpired";

export const countAndFinalizeProposal = async (proposalId: string) => {
  const proposal = await proposalsDb.get(proposalId, true);

  if (await isExpired(proposal, PROPOSAL_STATE.VOTING)) {
    const votes = await votesSubcollectionDb.getMany(
      { proposalId: proposal.id },
      false
    );

    const totalMembersWithVotingRight =
      await calculateTotalMembersWithVotingRights(
        proposal,
        proposal.data.args.commonId
      );

    let safeCalculatedVotes: CalculatedVotes = {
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

      const governance = await governanceDb.get(
        { commonId: proposal.data.args.commonId },
        true
      );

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
};
