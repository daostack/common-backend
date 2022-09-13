import { ACTIONS } from '../../shared/enums/governance/ACTIONS';
import { CommonMember } from '../../shared/interfaces/commons/CommonMember';
import { genericWhere } from '../../util/db/genericWhere';
import { ArgumentError } from '../../util/errors';
import { CommonMembersSubcollection } from "../db/commonMembers/CommonMembersSubcollection";

export type ModerationActions =
  ACTIONS.RECEIVE_REPORT_DISCUSSION_NOTIFICATION |
  ACTIONS.RECEIVE_REPORT_MESSAGE_NOTIFICATION |
  ACTIONS.RECEIVE_REPORT_PROPOSAL_NOTIFICATION


export const getCommonNotificationModerators = async (commonId: string, type: ModerationActions) => {

  if (!commonId) throw new ArgumentError(commonId)

  if (type !== ACTIONS.RECEIVE_REPORT_DISCUSSION_NOTIFICATION ||
    ACTIONS.RECEIVE_REPORT_MESSAGE_NOTIFICATION ||
    ACTIONS.RECEIVE_REPORT_PROPOSAL_NOTIFICATION
  ) throw new ArgumentError(type)

  const moderators = await genericWhere<CommonMember>(CommonMembersSubcollection(commonId), { allowedActions: { [type]: true } })

  return moderators.map(({ userId }) => userId)
};
