import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { governanceDb } from "../../../governance/db";
import { PROPOSALS } from "../../../shared/enums";
import {
  CommonMember,
  AssignCircle,
  Weight,
  RemoveCircle,
} from "../../../shared/interfaces";
import { DbOperationConfig } from "../../../util";
import { CommonError } from "../../../util/errors";
import { findGovCircleWithIndex } from "../../../util/helpers";
import { OmittedConstantProposalKeys } from "../../db/proposals/add";

export const calculateTotalMembersWithVotingRights = async (
  proposal: OmittedConstantProposalKeys,
  commonId: string,
  commonMembers?: CommonMember[],
  dbConfig?: DbOperationConfig
) => {
  const governance = await governanceDb.get({ commonId }, true, dbConfig);

  const { proposals } = governance;

  const commonMembersRef =
    commonMembers ||
    (await CommonMembersSubcollectionDb.getMany(
      {
        commonId,
      },
      true,
      dbConfig
    ));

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

  return commonMembersRef.reduce((accumulated, commonMember: CommonMember) => {
    const circlesData = generateCirclesDataForCommonMember(
      governance.circles,
      commonMember.circleIds
    );
    if (
      proposalWeights.find(
        ({ circles }) => circlesData.circles.bin & circles.bin
      )
    ) {
      accumulated.push(commonMember);
      return accumulated;
    }
    return accumulated;
  }, [] as CommonMember[]);
};
