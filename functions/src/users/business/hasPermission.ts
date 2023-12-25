import { generateCirclesDataForCommonMember } from "../../commons/business/generateCirclesDataForCommonMember";
import { ACTIONS, PROPOSALS } from "../../shared/enums";
import { CommonMember, Circles } from "../../shared/interfaces";
import { CommonError } from "../../util/errors";

type Query = {
  commonMember: CommonMember;
  circles: Circles;
} & (
  | {
      action: ACTIONS;
    }
  | {
      proposal: PROPOSALS;
    }
);

/**
 * Doesnt check for nested permissions, i.e assign/remove circle - these are check on the proposal creation level
 */
export const hasPermission = (query: Query, throws = false) => {
  const { commonMember, circles } = query;
  if (!commonMember) return false;

  const data = generateCirclesDataForCommonMember(
    circles,
    commonMember.circleIds
  );

  if (
    "proposal" in query &&
    Object.values(PROPOSALS).includes(query.proposal)
  ) {
    if (!data?.allowedActions[ACTIONS.CREATE_PROPOSAL]) return false;

    const allowed = data?.allowedProposals[query.proposal];

    if (!allowed && throws)
      throw new CommonError("user not authorized", {
        userId: commonMember.id,
        key: query.proposal,
      });

    return !!allowed;
  }

  if ("action" in query && Object.values(ACTIONS).includes(query.action)) {
    const allowed = data?.allowedActions[query.action];

    if (!allowed && throws)
      throw new CommonError("user not authorized", {
        userId: commonMember.id,
        key: query.action,
      });

    return !!allowed;
  }

  return false;
};
