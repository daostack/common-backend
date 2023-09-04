import {
  DbOperationType,
  createEvent,
  genericWhere,
  runManagerTransaction,
} from "../../util";
import {
  EVENT_TYPES,
  SUBSCRIPTION_STATUS,
  PROPOSALS,
  PROPOSAL_STATE,
} from "../../shared/enums";
import { LeaveCommonPayload } from "../../shared/types";
import { commonsDb } from "../db/common";
import { SubscriptionsCollection } from "../../subscriptions/db/SubscriptionsCollection";
import { removeCommonMember } from "../business/removeCommonMember";
import { cancelSubscription } from "../../subscriptions/business";
import { proposalsDb } from "../../proposals/db/proposals";
import { ProposalsCollection } from "../../proposals/db/proposals/ProposalsCollection";
import { CommonError } from "../../util/errors";
import {
  checkLeaveCommonErrors,
  LEAVE_COMMON_ERRORS,
} from "../business/checkLeaveCommonErrors";
import { getAllSubCommonIdsByCommonId } from "../business/getAllSubcommonsByCommonId";
import { unfollowByCommonIds } from "../business/unfollowByCommonIds";

/**
 * Leave the common
 * @param payload.commonId - the common id
 * @param payload.userId - the current user
 * @return true if success, error if error
 */

export const leave = async (payload: LeaveCommonPayload) => {
  const { userId, commonId } = payload;

  const common = await commonsDb.get(commonId, true);

  const leaveCommonErrors = new Set(
    await checkLeaveCommonErrors(commonId, userId)
  );

  if (leaveCommonErrors.has(LEAVE_COMMON_ERRORS.LAST_IN_CRITICAL_CIRCLE)) {
    throw new CommonError(LEAVE_COMMON_ERRORS.LAST_IN_CRITICAL_CIRCLE);
  }

  if (leaveCommonErrors.has(LEAVE_COMMON_ERRORS.LAST_MEMBER)) {
    throw new CommonError(LEAVE_COMMON_ERRORS.LAST_MEMBER);
  }

  const userSubs = await genericWhere(SubscriptionsCollection, {
    userId,
    commonId,
    status: [SUBSCRIPTION_STATUS.Active, SUBSCRIPTION_STATUS.PaymentFailed],
  });

  const activeProposals = [
    ...(await genericWhere(ProposalsCollection, {
      data: { args: { proposerId: userId, commonId } },
      state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING],
    })),
    ...(await genericWhere(ProposalsCollection, {
      type: PROPOSALS.ASSIGN_CIRCLE,
      data: { args: { userId, commonId } },
      state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING],
    })),
    ...(await genericWhere(ProposalsCollection, {
      type: PROPOSALS.REMOVE_CIRCLE,
      data: { args: { userId, commonId } },
      state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING],
    })),
    ...(await genericWhere(ProposalsCollection, {
      type: PROPOSALS.FUNDS_ALLOCATION,
      data: { args: { otherMemberId: userId, commonId } },
      state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING],
    })),
  ];

  await Promise.all(
    activeProposals.map(async (proposal) => {
      await proposalsDb.update(proposal.id, {
        state: PROPOSAL_STATE.RETRACTED,
      });
    })
  );

  for await (const sub of userSubs) {
    await cancelSubscription(sub, SUBSCRIPTION_STATUS.CanceledByUser);
  }

  const subcommonIds = await getAllSubCommonIdsByCommonId(commonId, [commonId]);

  if (subcommonIds?.length) {
    await runManagerTransaction(async (manager) => {
      const dbConfig = {
        manager,
        type: DbOperationType.TransactionManager,
      } as const;
      await unfollowByCommonIds(userId, subcommonIds, dbConfig);
    });
  }

  // remove member from common
  await removeCommonMember(common, userId);

  // fire the event
  await createEvent({
    userId,
    objectId: commonId,
    type: EVENT_TYPES.USER_LEFT_COMMON,
  });

  return true;
};
