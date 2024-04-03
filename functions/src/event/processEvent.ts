import * as discussionEventHandlers from "../discussion/eventHandlers";
import * as proposalsEventHandlers from "../proposals/eventHandlers";
import * as chatEventHandlers from "../chat/eventHandlers";
import * as commonEventHandlers from "../commons/eventHandlers";
import * as paymentsEventHandlers from "../payments/eventHandlers";
import * as userEventHandlers from "../users/eventHandlers";

import { IEvent } from "../shared/interfaces";
import { EVENT_TYPES } from "../shared/enums";
import { isEventType } from "./utils/isEventType";

export const processEvent = async (event: IEvent): Promise<void> => {
  if (
    isEventType(event, EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_COMPLETED) ||
    isEventType(event, EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_COMPLETED) ||
    isEventType(event, EVENT_TYPES.REQUEST_TO_JOIN_COMPLETED) ||
    isEventType(event, EVENT_TYPES.COMMON_GOVERNANCE_UPDATED)
  ) {
    await proposalsEventHandlers.onRecalculateTotalVotingPower(event);
  } else if (isEventType(event, EVENT_TYPES.DISCUSSION_DELETED)) {
    await discussionEventHandlers.onDiscussionDeleted(event);
  } else if (isEventType(event, EVENT_TYPES.DISCUSSION_CREATED)) {
    await discussionEventHandlers.onDiscussionCreated(event);
  } else if (isEventType(event, EVENT_TYPES.MESSAGE_CREATED)) {
    await discussionEventHandlers.onMessageCreated(event);
  } else if (isEventType(event, EVENT_TYPES.REQUEST_TO_JOIN_ACCEPTED)) {
    await proposalsEventHandlers.onRequestToJoinAccepted(event);
  } else if (isEventType(event, EVENT_TYPES.DELETE_COMMON_PROPOSAL_ACCEPTED)) {
    await proposalsEventHandlers.onDeleteCommonProposalAccepted(event);
  } else if (isEventType(event, EVENT_TYPES.FUNDING_REQUEST_ACCEPTED)) {
    await proposalsEventHandlers.onFundingRequestAccepted(event);
  } else if (isEventType(event, EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_ACCEPTED)) {
    await proposalsEventHandlers.onCreateCircleProposalAccepted(event);
  } else if (isEventType(event, EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_ACCEPTED)) {
    await proposalsEventHandlers.onAssignCircleProposalAccepted(event);
  } else if (isEventType(event, EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_ACCEPTED)) {
    await proposalsEventHandlers.onRemoveCircleProposalAccepted(event);
  } else if (isEventType(event, EVENT_TYPES.PROCESS_VOTE)) {
    await proposalsEventHandlers.onVoteChange(event);
  } else if (isEventType(event, EVENT_TYPES.CHAT_MESSAGE_CREATED)) {
    await chatEventHandlers.onChatMessageCreated(event);
  } else if (isEventType(event, EVENT_TYPES.COMMON_MEMBER_ADDED)) {
    await proposalsEventHandlers.onRecalculateTotalVotingPower(event);
    await commonEventHandlers.onCommonMemberAdded(event);
  } else if (isEventType(event, EVENT_TYPES.COMMON_MEMBER_REMOVED)) {
    await proposalsEventHandlers.onRecalculateTotalVotingPower(event);
    await commonEventHandlers.onCommonMemberRemoved(event);
  } else if (isEventType(event, EVENT_TYPES.COMMON_FEED_ITEM_DELETED)) {
    await commonEventHandlers.onFeedItemDeleted(event);
  } else if (isEventType(event, EVENT_TYPES.COMMON_FEED_ITEM_LINKED)) {
    await commonEventHandlers.onFeedItemLinked(event);
  } else if (isEventType(event, EVENT_TYPES.COMMON_FEED_ITEM_MOVED)) {
    await commonEventHandlers.onFeedItemMoved(event);
  } else if (isEventType(event, EVENT_TYPES.NEW_FEED_ITEM_CREATED)) {
    await commonEventHandlers.onNewFeedItemCreated(event);
  } else if (isEventType(event, EVENT_TYPES.COMMON_CREATED)) {
    await commonEventHandlers.onCommonCreated(event);
  } else if (isEventType(event, EVENT_TYPES.COMMON_DEACTIVATED)) {
    await commonEventHandlers.onCommonDeactivated(event);
  } else if (isEventType(event, EVENT_TYPES.USER_FOLLOWED_COMMON)) {
    await commonEventHandlers.onCommonFollowed(event);
  } else if (isEventType(event, EVENT_TYPES.USER_UNFOLLOWED_COMMON)) {
    await commonEventHandlers.onCommonUnfollowed(event);
  } else if (isEventType(event, EVENT_TYPES.USER_DELETED)) {
    await userEventHandlers.onUserDeleted(event);
  } else if (
    isEventType(event, EVENT_TYPES.FUNDING_REQUEST_INVOICES_UPLOADED)
  ) {
    await paymentsEventHandlers.onFundingRequestInvoicesUploaded(event);
  } else if (isEventType(event, EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_APPROVED)) {
    await paymentsEventHandlers.onFundingRequestTrusteeApproved(event);
  } else if (isEventType(event, EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED)) {
    await paymentsEventHandlers.onPaymeSellerValidationApproved(event);
  } else if (isEventType(event, EVENT_TYPES.DELETE_COMMON_PROPOSAL_COMPLETED)) {
    await proposalsEventHandlers.onDeleteCommonProposalCompleted(event);
  } else if (isEventType(event, EVENT_TYPES.PROPOSAL_DELETED)) {
    await proposalsEventHandlers.onProposalDeleted(event);
  } else if (
    isEventType(event, EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_CREATED) ||
    isEventType(event, EVENT_TYPES.DELETE_COMMON_PROPOSAL_CREATED) ||
    isEventType(event, EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_CREATED) ||
    isEventType(event, EVENT_TYPES.FUNDING_REQUEST_CREATED) ||
    isEventType(event, EVENT_TYPES.REQUEST_TO_JOIN_CREATED) ||
    isEventType(event, EVENT_TYPES.SURVEY_CREATED) ||
    isEventType(event, EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_CREATED)
  ) {
    await proposalsEventHandlers.onProposalCreated(event);
  } else if (isEventType(event, EVENT_TYPES.PROJECT_CREATED)) {
    await commonEventHandlers.onProjectCreated(event);
  }
};
