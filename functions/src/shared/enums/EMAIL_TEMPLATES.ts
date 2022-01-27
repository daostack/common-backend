import { approvePayout } from '../../notification/email/templates/approvePayout';
import { userCommonCreated } from '../../notification/email/templates/userCommonCreated';
import { userJoinedSuccess } from '../../notification/email/templates/userJoinedSuccess';
import { adminPayInSuccess } from '../../notification/email/templates/adminPayInSuccess';
import { adminCommonCreated } from '../../notification/email/templates/adminCommonCreated';
import { userCommonFeatured } from '../../notification/email/templates/userCommonFeatured';
import { requestToJoinSubmitted } from '../../notification/email/templates/requestToJoinSubmitted';
import { proposerFundingRequestAcceptedIsraeli } from '../../notification/email/templates/proposerFundingRequestAcceptedIsraeli';
import { proposerFundingRequestAcceptedForeign } from '../../notification/email/templates/proposerFundingRequestAcceptedForeign';
import { commonOwnerFundingRequestAcceptedIsraeli } from '../../notification/email/templates/commonOwnerFundingRequestAcceptedIsraeli';
import { commonOwnerFundingRequestAcceptedForeign } from '../../notification/email/templates/commonOwnerFundingRequestAcceptedForeign';
import { userJoinedButFailedPayment } from '../../notification/email/templates/userJoinedButFailedPayment';
import { adminFundingRequestAccepted } from '../../notification/email/templates/adminFundingRequestAccepted';
import { adminPreauthorizationFailed } from '../../notification/email/templates/adminPreauthorizationFailed';
import { adminJoinedButPaymentFailed } from '../../notification/email/templates/adminJoinedButFailedPayment';
import { subscriptionCanceled } from '../../notification/email/templates/subscriptionCanceled';
import { subscriptionChargeFailed } from '../../notification/email/templates/subscriptionChargeFailed';
import { subscriptionCharged } from '../../notification/email/templates/subscriptionCharged';
import { userFundingRequestAcceptedInsufficientFunds } from '../../notification/email/templates/userFundingRequestAcceptedInsufficientFunds';
import { adminContentReported } from '../../notification/email/templates/adminContentReported';
import { adminFundingRequestInvoicesNotUploaded } from '../../notification/email/templates/payments/adminFundingRequestInvoicesNotUploaded';
import { proposerFundingRequestInvoicesNotUploaded } from '../../notification/email/templates/payments/proposerFundingRequestInvoicesNotUploaded';
import { adminFundingRequestTransferCompleted } from '../../notification/email/templates/payments/adminFundingRequestTransferCompleted';
import { proposerFundingRequestTransferCompleted } from '../../notification/email/templates/payments/proposerFundingRequestTransferCompleted';
import { commonOwnerFundingRequestTransferCompleted } from '../../notification/email/templates/payments/commonOwnerFundingRequestTransferCompleted';
import { adminFundingRequestTrusteeRejected } from '../../notification/email/templates/payments/adminFundingRequestTrusteeRejected';
import { proposerFundingRequestTrusteeRejected } from '../../notification/email/templates/payments/proposerFundingRequestTrusteeRejected';

export const EMAIL_TEMPLATES = {
    requestToJoinSubmitted,
    adminCommonCreated,
    adminFundingRequestAccepted,
    adminPreauthorizationFailed,
    userCommonCreated,
    userCommonFeatured,
    proposerFundingRequestAcceptedIsraeli,
    proposerFundingRequestAcceptedForeign,
    commonOwnerFundingRequestAcceptedIsraeli,
    commonOwnerFundingRequestAcceptedForeign,
    userJoinedButFailedPayment,
    userJoinedSuccess,
    adminJoinedButPaymentFailed,
    adminPayInSuccess,
    approvePayout,
    subscriptionCanceled,
    subscriptionCharged,
    subscriptionChargeFailed,
    userFundingRequestAcceptedInsufficientFunds,
    adminContentReported,

    //payments
    adminFundingRequestInvoicesNotUploaded,
    proposerFundingRequestInvoicesNotUploaded,
    adminFundingRequestTransferCompleted,
    proposerFundingRequestTransferCompleted,
    commonOwnerFundingRequestTransferCompleted,
    adminFundingRequestTrusteeRejected,
    proposerFundingRequestTrusteeRejected,
};

export enum EMAIL_TEMPLATE_IDS {
    COMMON_CREATED_ADMIN_EN = "d-af129c2c4d744df593d6fed9c5df9b0f",
    COMMON_CREATED_USER_EN = "d-c24f665295f246479f4eac0da696af35",
    REQUEST_TO_JOIN_SUBMITTED_USER_EN = "d-b0feaa8f49024d54b3fcd569f34101a4",
    COMMON_FEATURED_USER_EN = "d-e8062f1ab5984bfba1e8fc6a7d156ead",
    FUNDING_REQUEST_ACCEPTED_ADMIN_EN = "d-9ac1aaf2367c478c9b66815c0ea6acea",
    FUNDING_REQUEST_ACCEPTED_USER_EN = "d-274b1563b6194f949547995d50d4ae46",
    FUNDING_REQUEST_ACCEPTED_INSUFFICIENT_FUNDS_USER_EN = "d-03c93613e7024ff686dc2344bbd9f23f"
}