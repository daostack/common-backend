import { governanceDb } from "../../governance/db";
import { ACTIONS } from "../../shared/enums";
import { ArgumentError } from "../../util/errors";
import { CommonMembersSubcollection } from "../db/commonMembers/CommonMembersSubcollection";

export type ModerationActions =
  | ACTIONS.RECEIVE_REPORT_DISCUSSION_NOTIFICATION
  | ACTIONS.RECEIVE_REPORT_MESSAGE_NOTIFICATION
  | ACTIONS.RECEIVE_REPORT_PROPOSAL_NOTIFICATION;

export const getCommonNotificationModerators = async (
  commonId: string,
  type: ModerationActions
) => {
  if (!commonId) throw new ArgumentError(commonId);

  if (
    type !== ACTIONS.RECEIVE_REPORT_DISCUSSION_NOTIFICATION ||
    ACTIONS.RECEIVE_REPORT_MESSAGE_NOTIFICATION ||
    ACTIONS.RECEIVE_REPORT_PROPOSAL_NOTIFICATION
  )
    throw new ArgumentError(type);

  const governance = await governanceDb.get({ commonId }, true);

  const allowedCircleIds = Object.values(governance.circles)
    .filter((circle) => circle.allowedActions[type])
    .map((circle) => circle.id);

  const moderators = (
    await CommonMembersSubcollection(commonId)
      .where("circleIds", "array-contains-any", allowedCircleIds)
      .get()
  ).docs.map((mod) => mod.data());

  return moderators.map(({ userId }) => userId);
};
