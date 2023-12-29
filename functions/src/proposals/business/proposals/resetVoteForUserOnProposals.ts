import { PROPOSAL_STATE, VOTE_OUTCOME } from "../../../shared/enums";
import {
  Proposal,
  CommonMember,
  Vote,
  CirclesMap,
} from "../../../shared/interfaces";
import {
  DbOperationConfig,
  genericWhereQuery,
  whereOperation,
} from "../../../util/db";
import { proposalsDb } from "../../db/proposals";
import { ProposalsCollection } from "../../db/proposals/ProposalsCollection";
import { votesSubcollectionDb } from "../../db/votes";
import { governanceDb } from "../../../governance/db";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";

interface ResetVotes {
  commonId: string;
  proposalId: string;
  commonMember: CommonMember;
}

export const resetVoteForUserOnProposals = async (
  { proposalId, commonId, commonMember }: ResetVotes,
  dbConfig: DbOperationConfig
) => {
  const countDownProposals = await whereOperation(
    dbConfig,
    genericWhereQuery(
      ProposalsCollection,
      {
        data: {
          args: {
            commonId,
          },
        },
        state: PROPOSAL_STATE.VOTING,
      },
      {}
    )
  );

  const proposalsVotedOn =
    (await Promise.all(
      countDownProposals.docs.map(async (countdownProposalDoc) => {
        if (countdownProposalDoc.id === proposalId) return;
        const countdownProposal = countdownProposalDoc.data();

        const vote = await votesSubcollectionDb.get(
          {
            proposalId: countdownProposalDoc.id,
            userId: commonMember.userId,
          },
          false,
          dbConfig
        );

        const governance = await governanceDb.get(
          { commonId: countdownProposal.data.args.commonId },
          true,
          dbConfig
        );

        const circlesData = generateCirclesDataForCommonMember(
          governance.circles,
          commonMember.circleIds
        );

        if (vote) {
          const weight = countdownProposal.global.weights.find(
            ({ circles }) => circlesData.circles.bin & circles.bin
          );

          if (weight) {
            const { circles } = weight;
            return { countdownProposal, vote, circles };
          } else return;
        }
      })
    )) || [];

  await Promise.all(
    proposalsVotedOn.map(async (proposalElement) => {
      if (!proposalElement) return;

      const { countdownProposal, vote, circles } = proposalElement;

      if (!vote.outcome) return;

      const prevCircleOutcomeCount =
        countdownProposal.votes.circles?.[circles.bin]?.[vote.outcome];

      await proposalsDb.update(
        countdownProposal.id,
        {
          "votes.circles": {
            ...countdownProposal.votes.circles,
            [circles.bin]: {
              ...countdownProposal.votes.circles?.[circles.bin],
              [vote.outcome]:
                prevCircleOutcomeCount > 0 ? prevCircleOutcomeCount - 1 : 0,
            },
          },
          "votes.total":
            countdownProposal.votes.total - 1 > 0
              ? countdownProposal.votes.total - 1
              : 0,
          // TS Hack to use a variable as a key
          [`votes.${vote.outcome}` as `votes.${VOTE_OUTCOME.APPROVED}`]:
            countdownProposal.votes[vote.outcome] - 1 > 0
              ? countdownProposal.votes[vote.outcome] - 1
              : 0,
        },
        dbConfig
      );
    })
  );

  return proposalsVotedOn.filter((d) => d !== undefined) as {
    countdownProposal: Proposal;
    vote: Vote;
    circles: CirclesMap;
  }[];
};
