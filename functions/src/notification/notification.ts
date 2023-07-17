import { IEventObject } from "../shared/interfaces";
import { EVENT_TYPES } from "../shared/enums";

import { commonCreated } from "./definitions/commonCreated";
import { requestToJoinCreated } from "./definitions/requestToJoinCreated";
import { fundingRequestCreated } from "./definitions/fundingRequestCreated";
import { commonWhitelisted } from "./definitions/commonWhitelisted";
import { discussionMessageReported } from "./definitions/discussionMessageReported";
import { proposalReported } from "./definitions/proposalReported";
import { discussionReported } from "./definitions/discussionReported";
import { fundingRequestAccepted } from "./definitions/fundingRequestAccepted";
import { fundingRequestAcceptedInsufficientFunds } from "./definitions/fundingRequestAcceptedInsufficientFunds";
import { commonMemberAdded } from "./definitions/commonMemberAdded";
import { requestToJoinRejected } from "./definitions/requestToJoinRejected";
import { messageCreated } from "./definitions/messageCreated";
import { discussionCreated } from "./definitions/discussionCreated";
import { subscriptionCanceledByPaymentFailure } from "./definitions/subscriptionCanceledByPaymentFailure";
import { subscriptionCanceledByUser } from "./definitions/subscriptionCanceledByUser";
import { subscriptionPaymentConfirmed } from "./definitions/subscriptionPaymentConfirmed";
import { paymentConfirmed } from "./definitions/paymentConfirmed";
import { fundingRequestInvoicesNotUploaded } from "./definitions/fundingRequestInvoicesNotUploaded";
import { proposerFundingRequestTransferCompleted } from "./definitions/proposerFundingRequestTransferCompleted";
import { fundingRequestRejected } from "./definitions/fundingRequestRejected";
import { fundingRequestTrusteeRejected } from "./definitions/fundingRequestTrusteeRejected";
import { paymeSellerValidationWarning } from "./definitions/paymeSellerValidationWarning";
import { assignCircleProposalAccepted } from "./definitions/assignCircleProposalAccepted";
import { createCircleProposalAccepted } from "./definitions/createCircleProposalAccepted";
import { deleteCommonProposalAccepted } from "./definitions/deleteCommonProposalAccepted";
import { paymeSellerValidationRejected } from "./definitions/paymeSellerValidationRejected";
import { removeCircleProposalAccepted } from "./definitions/removeCircleProposalAccepted";
import { surveyAccepted } from "./definitions/surveyAccepted";
import { userCompletedSupportersFlow } from "./definitions/userCompletedSupportersFlow";
import { assignCircleProposalCreated } from "./definitions/assignCircleProposalCreated";
import { deleteCommonProposalCreated } from "./definitions/deleteCommonProposalCreated";
import { createCircleProposalCreated } from "./definitions/createCircleProposalCreated";
import { removeCircleProposalCreated } from "./definitions/removeCircleProposalCreated";
import { surveyCreated } from "./definitions/surveyCreated";
import { chatMessageCreated } from "./definitions/chatMessageCreated";

export const notifyData: Record<string, IEventObject> = {
  [EVENT_TYPES.COMMON_CREATED]: commonCreated,
  [EVENT_TYPES.REQUEST_TO_JOIN_CREATED]: requestToJoinCreated,
  [EVENT_TYPES.FUNDING_REQUEST_CREATED]: fundingRequestCreated,
  [EVENT_TYPES.COMMON_WHITELISTED]: commonWhitelisted,
  [EVENT_TYPES.DISCUSSION_MESSAGE_REPORTED]: discussionMessageReported,
  [EVENT_TYPES.PROPOSAL_REPORTED]: proposalReported,
  [EVENT_TYPES.DISCUSSION_REPORTED]: discussionReported,
  [EVENT_TYPES.FUNDING_REQUEST_ACCEPTED]: fundingRequestAccepted,
  [EVENT_TYPES.FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS]:
    fundingRequestAcceptedInsufficientFunds,
  [EVENT_TYPES.COMMON_MEMBER_ADDED]: commonMemberAdded,
  [EVENT_TYPES.REQUEST_TO_JOIN_REJECTED]: requestToJoinRejected,
  [EVENT_TYPES.MESSAGE_CREATED]: messageCreated,
  [EVENT_TYPES.DISCUSSION_CREATED]: discussionCreated,
  [EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_PAYMENT_FAILURE]:
    subscriptionCanceledByPaymentFailure,
  [EVENT_TYPES.SUBSCRIPTION_CANCELED_BY_USER]: subscriptionCanceledByUser,
  [EVENT_TYPES.SUBSCRIPTION_PAYMENT_CONFIRMED]: subscriptionPaymentConfirmed,
  [EVENT_TYPES.PAYMENT_CONFIRMED]: paymentConfirmed,
  [EVENT_TYPES.FUNDING_REQUEST_INVOICES_NOT_UPLOADED]:
    fundingRequestInvoicesNotUploaded,
  [EVENT_TYPES.FUNDING_REQUEST_TRANSFER_COMPLETED]:
    proposerFundingRequestTransferCompleted,
  [EVENT_TYPES.FUNDING_REQUEST_REJECTED]: fundingRequestRejected,
  [EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_REJECTED]: fundingRequestTrusteeRejected,
  [EVENT_TYPES.PAYME_SELLER_VALIDATION_WARNING]: paymeSellerValidationWarning,
  [EVENT_TYPES.PAYME_SELLER_VALIDATION_REJECTED]: paymeSellerValidationRejected,
  [EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_ACCEPTED]: assignCircleProposalAccepted,
  [EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_ACCEPTED]: removeCircleProposalAccepted,
  [EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_ACCEPTED]: createCircleProposalAccepted,
  [EVENT_TYPES.SURVEY_ACCEPTED]: surveyAccepted,
  [EVENT_TYPES.DELETE_COMMON_PROPOSAL_ACCEPTED]: deleteCommonProposalAccepted,
  [EVENT_TYPES.USER_COMPLETED_SUPPORTERS_FLOW]: userCompletedSupportersFlow,
  [EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_CREATED]: assignCircleProposalCreated,
  [EVENT_TYPES.DELETE_COMMON_PROPOSAL_CREATED]: deleteCommonProposalCreated,
  [EVENT_TYPES.CREATE_CIRCLE_PROPOSAL_CREATED]: createCircleProposalCreated,
  [EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_CREATED]: removeCircleProposalCreated,
  [EVENT_TYPES.SURVEY_CREATED]: surveyCreated,
  [EVENT_TYPES.CHAT_MESSAGE_CREATED]: chatMessageCreated,
};
