import { ACTIONS } from "../../shared/enums/governance/ACTIONS";
import { PROPOSALS } from "../../shared/enums/governance/PROPOSALS";
import { CommonMember } from "../../shared/interfaces/commons/CommonMember";

interface Query {
  commonMember: CommonMember,
  key: PROPOSALS | ACTIONS
}

/**
 * based on circle, needs refactoring
 */
export const hasPermission = async ({ commonMember, key }: Query) => {

  if (key in PROPOSALS) {
    return commonMember.allowedActions[ACTIONS.CREATE_PROPOSAL] && commonMember.allowedProposals[key]
  }

  return commonMember.allowedActions[key]
};
