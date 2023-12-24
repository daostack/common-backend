import { object, boolean, InferType } from "yup";
import { ACTIONS } from "../../../enums";

export const actions = object({
  [ACTIONS.CREATE_PROPOSAL]: boolean().isTrue(),
  [ACTIONS.CREATE_MESSAGE]: boolean().isTrue(),
  [ACTIONS.REPORT_PROPOSAL]: boolean().isTrue(),
  [ACTIONS.CREATE_VOTE]: boolean().isTrue(),
  [ACTIONS.REPORT_MESSAGE]: boolean().isTrue(),
  [ACTIONS.DELETE_MESSAGE]: boolean().isTrue(),
  [ACTIONS.CREATE_DISCUSSION]: boolean().isTrue(),
  [ACTIONS.REPORT_DISCUSSION]: boolean().isTrue(),
  [ACTIONS.DELETE_DISCUSSION]: boolean().isTrue(),
  [ACTIONS.CONTRIBUTE]: boolean().isTrue(),
  [ACTIONS.RECEIVE_FUNDS]: boolean().isTrue(),
  [ACTIONS.RECEIVE_REPORT_MESSAGE_NOTIFICATION]: boolean().isTrue(),
  [ACTIONS.RECEIVE_REPORT_DISCUSSION_NOTIFICATION]: boolean().isTrue(),
  [ACTIONS.RECEIVE_REPORT_PROPOSAL_NOTIFICATION]: boolean().isTrue(),
  [ACTIONS.HIDE_OR_UNHIDE_DISCUSSION]: boolean().isTrue(),
  [ACTIONS.HIDE_OR_UNHIDE_MESSAGE]: boolean().isTrue(),
  [ACTIONS.HIDE_OR_UNHIDE_PROPOSAL]: boolean().isTrue(),
  [ACTIONS.UPDATE_COMMON]: boolean().isTrue(),
  [ACTIONS.DELETE_COMMON]: boolean().isTrue(),
  [ACTIONS.CREATE_CIRCLE]: boolean().isTrue(),
  [ACTIONS.CREATE_PROJECT]: boolean().isTrue(),
  [ACTIONS.CREATE_SUBCOMMON]: boolean().isTrue(),
  [ACTIONS.INVITE_TO_CIRCLE]: boolean().isTrue(),
  [ACTIONS.LEAVE_CIRCLE]: boolean().isTrue(),
  [ACTIONS.PIN_OR_UNPIN_FEED_ITEMS]: boolean().isTrue(),
  [ACTIONS.MOVE_TO_HERE]: boolean().isTrue(),
  [ACTIONS.LINK_TO_HERE]: boolean().isTrue(),
  [ACTIONS.MOVE_FROM_HERE]: boolean().isTrue(),
  [ACTIONS.LINK_FROM_HERE]: boolean().isTrue(),
}).noUnknown(true);

export type Actions = InferType<typeof actions>;
