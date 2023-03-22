import { governanceDb } from "../../../governance/db";
import { PROPOSALS } from "../../../shared/enums/governance/PROPOSALS";
import { AssignCircle } from "../../../shared/interfaces/governance/proposals/AssignCircle";
import { Weight } from "../../../shared/interfaces/governance/proposals/BaseProposal";
import { RemoveCircle } from "../../../shared/interfaces/governance/proposals/RemoveCircle";
import { Proposal } from "../../../shared/interfaces/proposals/Proposal";
import { CommonError } from "../../../util/errors";
import { findGovCircleWithIndex } from "../../../util/helpers/findGovCircleWithIndex";

export const getProposalWeights = async (proposal: Proposal) => {
  const governance = await governanceDb.get(
    { commonId: proposal.data.args.commonId },
    true
  );
  const { proposals } = governance;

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
  return proposalWeights;
};
