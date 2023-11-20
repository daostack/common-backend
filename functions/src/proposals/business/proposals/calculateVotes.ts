import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { governanceDb } from "../../../governance/db";
import { CalculatedVotes, Proposal } from "../../../shared/interfaces";
import { CommonError } from "../../../util";
import { votesSubcollectionDb } from "../../db/votes";
import { processVote } from "../votes/processVote";
import { calculateTotalMembersWithVotingRights } from "./calculateTotalMembersWithVotingRights";

export const calculateProposalVotes = async (proposal: Proposal) => {
  const [governance, votes, allMembers, membersWithVotingRight] =
    await Promise.all([
      governanceDb.get({ commonId: proposal.data.args.commonId }, true),
      votesSubcollectionDb.getMany({ proposalId: proposal.id }, false),
      CommonMembersSubcollectionDb.getMany(
        { commonId: proposal.data.args.commonId },
        true
      ),
      calculateTotalMembersWithVotingRights(
        proposal,
        proposal.data.args.commonId
      ),
    ]);

  const totalMembersWithVotingRight = membersWithVotingRight.length;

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

  const votedMembers = new Set<string>();

  for (const vote of votes) {
    if (!vote.outcome) continue;
    const commonMember = membersWithVotingRight.find(
      (member) => member.userId === vote.voterId
    );

    if (!commonMember) {
      continue;
    }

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

    votedMembers.add(vote.voterId);
  }

  const notVotedMembers = new Set<string>();
  for (const member of allMembers) {
    const circlesData = generateCirclesDataForCommonMember(
      governance.circles,
      member.circleIds
    );

    if (
      proposal.global.weights.find(
        ({ circles }) => circlesData.circles.bin & circles.bin
      )
    ) {
      if (!votedMembers.has(member.userId)) {
        notVotedMembers.add(member.userId);
      }
    }
  }

  safeCalculatedVotes.notVoted = notVotedMembers.size;

  return {
    votes: safeCalculatedVotes,
    votedMembers,
    notVotedMembers,
  };
};
