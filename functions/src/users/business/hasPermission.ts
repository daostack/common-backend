import { ACTIONS } from "../../shared/enums/governance/ACTIONS";
import { PROPOSALS } from "../../shared/enums/governance/PROPOSALS";
import { CommonMember } from "../../shared/interfaces/commons/CommonMember";

interface Query {
  commonMember: CommonMember,
  key: PROPOSALS | ACTIONS
}

export const hasPermission = ({ commonMember, key }: Query) => {

  if (!commonMember) return false

  if (key in PROPOSALS) {
    return commonMember?.allowedActions[ACTIONS.CREATE_PROPOSAL] && commonMember?.allowedProposals[key]
  }

  return commonMember?.allowedActions[key]
};
