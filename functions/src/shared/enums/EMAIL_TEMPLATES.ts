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
import { adminPaymeSellerValidationApproved } from '../../notification/email/templates/payments/adminPaymeSellerValidationApproved';
import { proposerPayMeSellerValidationApproved } from '../../notification/email/templates/payments/proposerPayMeSellerValidationApproved';
import { commonOwnerPayMeSellerValidationApproved } from '../../notification/email/templates/payments/commonOwnerPayMeSellerValidationApproved';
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

    // payments
    adminPaymeSellerValidationApproved,
    proposerPayMeSellerValidationApproved,
    commonOwnerPayMeSellerValidationApproved,
    adminFundingRequestTrusteeRejected,
    proposerFundingRequestTrusteeRejected,
};
