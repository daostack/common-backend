import { EmailDefinition } from "../../shared/interfaces";
import { EVENT_TYPES } from "../../shared/enums";

import { commonCreated } from "../emailDefinitions/commonCreated";
import { requestToJoinCreated } from "../emailDefinitions/requestToJoinCreated";
import { fundingRequestCreated } from "../emailDefinitions/fundingRequestCreated";
import { commonWhitelisted } from "../emailDefinitions/commonWhitelisted";
import { discussionMessageReported } from "../emailDefinitions/discussionMessageReported";
import { proposalReported } from "../emailDefinitions/proposalReported";
import { discussionReported } from "../emailDefinitions/discussionReported";
import { fundingRequestAccepted } from "../emailDefinitions/fundingRequestAccepted";
import { fundingRequestAcceptedInsufficientFunds } from "../emailDefinitions/fundingRequestAcceptedInsufficientFunds";
import { commonMemberAdded } from "../emailDefinitions/commonMemberAdded";
import { messageCreated } from "../emailDefinitions/messageCreated";
import { discussionCreated } from "../emailDefinitions/discussionCreated";
import { subscriptionCanceledByPaymentFailure } from "../emailDefinitions/subscriptionCanceledByPaymentFailure";
import { subscriptionCanceledByUser } from "../emailDefinitions/subscriptionCanceledByUser";
import { subscriptionPaymentConfirmed } from "../emailDefinitions/subscriptionPaymentConfirmed";
import { paymentConfirmed } from "../emailDefinitions/paymentConfirmed";
import { fundingRequestInvoicesNotUploaded } from "../emailDefinitions/fundingRequestInvoicesNotUploaded";
import { proposerFundingRequestTransferCompleted } from "../emailDefinitions/proposerFundingRequestTransferCompleted";
import { fundingRequestTrusteeRejected } from "../emailDefinitions/fundingRequestTrusteeRejected";
import { paymeSellerValidationWarning } from "../emailDefinitions/paymeSellerValidationWarning";
import { assignCircleProposalAccepted } from "../emailDefinitions/assignCircleProposalAccepted";
import { createCircleProposalAccepted } from "../emailDefinitions/createCircleProposalAccepted";
import { deleteCommonProposalAccepted } from "../emailDefinitions/deleteCommonProposalAccepted";
import { paymeSellerValidationRejected } from "../emailDefinitions/paymeSellerValidationRejected";
import { removeCircleProposalAccepted } from "../emailDefinitions/removeCircleProposalAccepted";
import { surveyAccepted } from "../emailDefinitions/surveyAccepted";
import { userCompletedSupportersFlow } from "../emailDefinitions/userCompletedSupportersFlow";
import { assignCircleProposalCreated } from "../emailDefinitions/assignCircleProposalCreated";
import { deleteCommonProposalCreated } from "../emailDefinitions/deleteCommonProposalCreated";
import { createCircleProposalCreated } from "../emailDefinitions/createCircleProposalCreated";
import { removeCircleProposalCreated } from "../emailDefinitions/removeCircleProposalCreated";
import { surveyCreated } from "../emailDefinitions/surveyCreated";

export const eventToEmailDefinitions: Partial<
  Record<EVENT_TYPES, EmailDefinition>
> = {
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
};
