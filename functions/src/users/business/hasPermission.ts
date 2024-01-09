import { generateCirclesDataForCommonMember } from "../../commons/business/generateCirclesDataForCommonMember";
import { ACTIONS, PROPOSALS } from "../../shared/enums";
import { CommonMember, Circles } from "../../shared/interfaces";
import { CommonError } from "../../util/errors";

type Query = {
  commonMember: CommonMember;
  circles: Circles;
} & (
  | {
      action: Exclude<ACTIONS, ACTIONS.ASSIGN_CIRCLE>;
    }
  | {
      proposal: Exclude<
        PROPOSALS,
        PROPOSALS.ASSIGN_CIRCLE | PROPOSALS.REMOVE_CIRCLE
      >;
    }
  | {
      proposal: PROPOSALS.ASSIGN_CIRCLE | PROPOSALS.REMOVE_CIRCLE;
      circleId: string;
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

    let allowed = false;
    if (query.proposal === PROPOSALS.ASSIGN_CIRCLE) {
      allowed = !!data?.allowedProposals?.ASSIGN_CIRCLE?.[query.circleId];
    } else if (query.proposal === PROPOSALS.REMOVE_CIRCLE) {
      allowed = !!data?.allowedProposals?.REMOVE_CIRCLE?.[query.circleId];
    } else {
      allowed = !!data?.allowedProposals?.[query.proposal];
    }

    if (!allowed && throws)
      throw new CommonError("user not authorized", {
        userId: commonMember.id,
        proposal: query.proposal,
      });

    return !!allowed;
  }

  if ("action" in query && Object.values(ACTIONS).includes(query.action)) {
    const allowed = data?.allowedActions[query.action];

    if (!allowed && throws)
      throw new CommonError("user not authorized", {
        userId: commonMember.id,
        action: query.action,
      });

    return !!allowed;
  }

  return false;
};
