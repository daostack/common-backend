import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { governanceDb } from "../../../governance/db";
import { db } from "../../../settings";
import { PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums";
import {
  AssignCircle,
  Weight,
  RemoveCircle,
  Proposal,
} from "../../../shared/interfaces";
import { DbOperationType } from "../../../util";
import { CommonError } from "../../../util/errors";
import { findGovCircleWithIndex } from "../../../util/helpers";
import { isDefined } from "../../../util/isDefined";
import { votesSubcollectionDb } from "../../db/votes";

export const getAllEligableVotersForProposal = async (proposal: Proposal) => {
  if (
    proposal.state === PROPOSAL_STATE.DISCUSSION ||
    proposal.state === PROPOSAL_STATE.VOTING
  ) {
    return await db.runTransaction(async (transaction) => {
      const dbConfig = {
        type: DbOperationType.Transaction,
        transaction,
      } as const;
      const governance = await governanceDb.get(
        { commonId: proposal.data.args.commonId },
        true,
        dbConfig
      );

      const { proposals } = governance;

      const commonMembersRef = await CommonMembersSubcollectionDb.getMany(
        {
          commonId: proposal.data.args.commonId,
        },
        true,
        dbConfig
      );

      let proposalWeights: Weight[];

      if (
        proposal.type === PROPOSALS.ASSIGN_CIRCLE ||
        proposal.type === PROPOSALS.REMOVE_CIRCLE
      ) {
        const castedProposal = proposal as AssignCircle | RemoveCircle;

        findGovCircleWithIndex(
          governance.circles,
          castedProposal.data.args.circleId
        );

        const proposalDefinition = proposals[proposal.type];

        if (!proposalDefinition)
          throw new CommonError("Proposal type is not defined in governance", {
            proposal,
            governance,
          });

        const proposalGovDefinition =
          proposalDefinition[castedProposal.data.args.circleId];

        if (typeof proposalGovDefinition === "undefined")
          throw new CommonError("Proposal type is not defined in governance", {
            proposal,
            governance,
          });

        proposalWeights = proposalGovDefinition.global.weights;
      } else {
        const proposalDefinition = proposals[proposal.type];

        if (!proposalDefinition)
          throw new CommonError("Proposal type is not defined in governance", {
            proposal,
            governance,
          });

        proposalWeights = proposalDefinition.global.weights;
      }

      const data = await Promise.all(
        commonMembersRef.map(async (commonMember) => {
          const circlesData = generateCirclesDataForCommonMember(
            governance.circles,
            commonMember.circleIds
          );
          if (
            proposalWeights.find(
              ({ circles }) => circlesData.circles.bin & circles.bin
            )
          ) {
            const vote = await votesSubcollectionDb.get(
              { userId: commonMember.userId, proposalId: proposal.id },
              false
            );
            return { userId: commonMember.userId, vote };
          }
        })
      );

      return { data: data.filter(isDefined) };
    });
  } else {
    const allVotes = await votesSubcollectionDb.getMany({
      proposalId: proposal.id,
    });
    return {
      data: allVotes
        .map((vote) => {
          if (vote.outcome) return { userId: vote.voterId, vote };
          else return { userId: vote.voterId };
        })
        .filter(isDefined),
    };
  }
};
