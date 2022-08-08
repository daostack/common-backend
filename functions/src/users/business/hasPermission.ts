import { ACTIONS } from "../../shared/enums/governance/ACTIONS";
import { PROPOSALS } from "../../shared/enums/governance/PROPOSALS";
import { CommonMember } from "../../shared/interfaces/commons/CommonMember";
import { CommonError } from "../../util/errors";

interface Query {
  commonMember: CommonMember,
  key: PROPOSALS | ACTIONS
}

export const hasPermission = ({ commonMember, key }: Query, throws = false) => {

  if (!commonMember) return false

  if (key in PROPOSALS) {
    return commonMember?.allowedActions[ACTIONS.CREATE_PROPOSAL] && commonMember?.allowedProposals[key]
  }

  if (!commonMember?.allowedActions[key] && throws) throw new CommonError("user not authorized",
    { userId: commonMember.id, key })

  return commonMember?.allowedActions[key]
};
