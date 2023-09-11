import { PROPOSAL_STATE } from "../../../shared/enums";
import {
  Proposal,
  CommonMember,
  Vote,
  CirclesMap,
} from "../../../shared/interfaces";
import { DbOperationType, genericWhere } from "../../../util/db";
import { proposalsDb } from "../../db/proposals";
import { ProposalsCollection } from "../../db/proposals/ProposalsCollection";
import { votesSubcollectionDb } from "../../db/votes";
import { Transaction } from "firebase-admin/firestore";
import { governanceDb } from "../../../governance/db";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";

interface ResetVotes {
  commonId: string;
  proposalId: string;
  commonMember: CommonMember;
  transaction: Transaction;
}

export const resetVoteForUserOnProposals = async ({
  proposalId,
  commonId,
  commonMember,
  transaction,
}: ResetVotes) => {
  const countDownProposals = await genericWhere<Proposal>(
    ProposalsCollection,
    {
      data: {
        args: {
          commonId,
        },
      },
      state: PROPOSAL_STATE.VOTING,
    },
    { transaction }
  );

  const proposalsVotedOn =
    (await Promise.all(
      countDownProposals.map(async (countdownProposal) => {
        const dbConfig = {
          type: DbOperationType.Transaction,
          transaction,
        } as const;

        if (countdownProposal.id === proposalId) return;

        const vote = await votesSubcollectionDb.transactional.get(
          {
            transaction,
            proposalId: countdownProposal.id,
            userId: commonMember.userId,
          },
          false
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

      await proposalsDb.transactional.update(
        transaction,
        countdownProposal.id,
        {
          votes: {
            circles: {
              [circles.bin]: {
                [vote.outcome]:
                  prevCircleOutcomeCount > 0 ? prevCircleOutcomeCount - 1 : 0,
              },
            },
            total:
              countdownProposal.votes.total - 1 > 0
                ? countdownProposal.votes.total - 1
                : 0,
            [vote.outcome]:
              countdownProposal.votes[vote.outcome] - 1 > 0
                ? countdownProposal.votes[vote.outcome] - 1
                : 0,
          },
        }
      );
    })
  );

  return proposalsVotedOn.filter((d) => d !== undefined) as {
    countdownProposal: Proposal;
    vote: Vote;
    circles: CirclesMap;
  }[];
};
