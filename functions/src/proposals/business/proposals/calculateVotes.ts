import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { governanceDb } from "../../../governance/db";
import { CalculatedVotes, Proposal } from "../../../shared/interfaces";
import { CommonError } from "../../../util";
import { votesSubcollectionDb } from "../../db/votes";
import { processVote } from "../votes/processVote";
import { calculateTotalMembersWithVotingRights } from "./calculateTotalMembersWithVotingRights";

export const calculateProposalVotes = async (proposal: Proposal) => {
  const [governance, votes, allMembers, totalMembersWithVotingRight] =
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
    const commonMember = allMembers.find(
      (member) => member.userId === vote.voterId
    );
    if (!commonMember)
      throw new CommonError("Common member not found", {
        userId: vote.voterId,
        commonId: proposal.data.args.commonId,
      });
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
