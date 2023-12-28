import { isCommonMember } from "../../../commons/business";
import { CommonError } from "../../../util/errors";
import { proposalsDb } from "../../db/proposals";
import { isExpired } from "..";
import { PROPOSAL_STATE, ACTIONS } from "../../../shared/enums";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { hasPermission } from "../../../users/business";
import { governanceDb } from "../../../governance/db";
import { generateCirclesDataForCommonMember } from "../../../commons/business/generateCirclesDataForCommonMember";

export const validateVote = async (proposalId: string, voterId: string) => {
  const proposal = await proposalsDb.get(proposalId, true);

  if (!(await isCommonMember(proposal.data.args.commonId, voterId)))
    throw new CommonError(
      "Cannot vote for proposals in commons that you are not member of"
    );

  const commonMember = await CommonMembersSubcollectionDb.get(
    { commonId: proposal.data.args.commonId, userId: voterId },
    true
  );

  const governance = await governanceDb.get(
    { commonId: proposal.data.args.commonId },
    true
  );

  hasPermission(
    { commonMember, circles: governance.circles, action: ACTIONS.CREATE_VOTE },
    true
  );

  const circlesData = generateCirclesDataForCommonMember(
    governance.circles,
    commonMember.circleIds
  );

  if (
    !proposal.global.weights.find(
      ({ circles }) => circlesData.circles.bin & circles.bin
    )
  )
    throw new CommonError("User has no voting weight", { proposalId, voterId });

  if (proposal.state !== PROPOSAL_STATE.VOTING)
    throw new CommonError("Proposal is not in voting", { proposalId, voterId });

  if (await isExpired(proposal, PROPOSAL_STATE.VOTING))
    throw new CommonError("Vote was tried to be cast on expired proposal");
};
