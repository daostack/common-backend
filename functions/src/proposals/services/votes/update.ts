import { merge } from "lodash";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { governanceDb } from "../../../governance/db";
import { db } from "../../../settings";
import { EVENT_TYPES, VOTE_OUTCOME } from "../../../shared/enums";
import { UpdateVote } from "../../../shared/schemas";
import { DbOperationType, createEvent } from "../../../util/db";
import { CommonError } from "../../../util/errors";
import { proposalsDb } from "../../db/proposals";
import { votesSubcollectionDb } from "../../db/votes";

export const updateVote = async ({
  proposalId,
  outcome,
  voterId,
}: UpdateVote) => {
  return await db.runTransaction(async (transaction) => {
    const dbConfig = {
      type: DbOperationType.Transaction,
      transaction,
    } as const;
    const vote = await votesSubcollectionDb.transactional.get(
      {
        transaction,
        proposalId,
        userId: voterId,
      },
      true
    );

    const proposal = await proposalsDb.get(proposalId, true, dbConfig);

    const commonMember = await CommonMembersSubcollectionDb.get(
      {
        userId: voterId,
        commonId: proposal.data.args.commonId,
      },
      true,
      dbConfig
    );

    const governance = await governanceDb.get(
      { commonId: proposal.data.args.commonId },
      true,
      dbConfig
    );

    const circlesData = generateCirclesDataForCommonMember(
      governance.circles,
      commonMember.circleIds
    );

    const updatedVote = await votesSubcollectionDb.transactional.update({
      transaction,
      vote: { outcome },
      proposalId,
      voteId: vote.id,
    });

    const weight = proposal.global.weights.find(
      ({ circles }) => circlesData.circles.bin & circles.bin
    );

    if (!weight) throw new CommonError("weight not found", proposal);

    if (!vote.outcome) return;

    const { circles: circlesMap } = weight;

    const prevCircleOutcomeCount =
      proposal.votes.circles?.[circlesMap.bin]?.[vote.outcome];

    if (!vote.outcome) return;

    await proposalsDb.update(
      proposal.id,
      {
        "votes.circles": {
          ...proposal.votes.circles,
          [circlesMap.bin]: {
            ...proposal.votes.circles?.[circlesMap.bin],
            [vote.outcome]:
              prevCircleOutcomeCount > 0 ? prevCircleOutcomeCount - 1 : 0,
          },
        },
        "votes.total":
          proposal.votes.total - 1 > 0 ? proposal.votes.total - 1 : 0,
        // TS Hack to use a variable as a key
        [`votes.${vote.outcome}` as `votes.${VOTE_OUTCOME.APPROVED}`]:
          proposal.votes[vote.outcome] - 1 > 0
            ? proposal.votes[vote.outcome] - 1
            : 0,
      },
      dbConfig
    );

    await createEvent({
      type: EVENT_TYPES.PROCESS_VOTE,
      objectIds: [vote.id, proposalId],
      userId: vote.voterId,
    });

    return merge(vote, updatedVote);
  });
};
