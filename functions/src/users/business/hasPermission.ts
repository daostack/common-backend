import { ACTIONS } from "../../shared/enums/governance/ACTIONS";
import { PROPOSALS } from "../../shared/enums/governance/PROPOSALS";
import { CommonMember } from "../../shared/interfaces/commons/CommonMember";
import { CommonError } from "../../util/errors";

interface Query {
  commonMember: CommonMember,
  key: PROPOSALS | ACTIONS
}

/**
 * Doesnt check for nested permissions, i.e assign/remove circle - these are check on the proposal creation level
 */
export const hasPermission = ({ commonMember, key }: Query, throws = false) => {

  if (!commonMember) return false

  if (Object.values(PROPOSALS).includes(key as PROPOSALS)) {

    if (!commonMember?.allowedActions[ACTIONS.CREATE_PROPOSAL]) return false

    const allowed = commonMember?.allowedProposals[key as PROPOSALS];

    if (!allowed && throws) throw new CommonError("user not authorized", { userId: commonMember.id, key })

    return allowed
  }

  if (Object.values(ACTIONS).includes(key as ACTIONS)) {
    const allowed = commonMember?.allowedActions[key as ACTIONS];

    if (!allowed && throws) throw new CommonError("user not authorized", { userId: commonMember.id, key })

    return allowed
  }

  return false
};
