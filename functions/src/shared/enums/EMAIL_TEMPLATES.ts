import { approvePayout } from '../../notification/email/templates/approvePayout';
import { userCommonCreated } from '../../notification/email/templates/userCommonCreated';
import { userJoinedSuccess } from '../../notification/email/templates/userJoinedSuccess';
import { adminPayInSuccess } from '../../notification/email/templates/adminPayInSuccess';
import { adminCommonCreated } from '../../notification/email/templates/adminCommonCreated';
import { userCommonFeatured } from '../../notification/email/templates/userCommonFeatured';
import { requestToJoinSubmitted } from '../../notification/email/templates/requestToJoinSubmitted';
import { userFundingRequestAcceptedUnknown } from '../../notification/email/templates/userFundingRequestAcceptedUnknown';
import { userFundingRequestAcceptedIsraeli } from '../../notification/email/templates/userFundingRequestAcceptedIsraeli';
import { userFundingRequestAcceptedForeign } from '../../notification/email/templates/userFundingRequestAcceptedForeign';
import { userFundingRequestAcceptedZeroAmount } from '../../notification/email/templates/userFundingRequestAcceptedZeroAmount';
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

export const EMAIL_TEMPLATES = {
    requestToJoinSubmitted,
    adminCommonCreated,
    adminFundingRequestAccepted,
    adminPreauthorizationFailed,
    userCommonCreated,
    userCommonFeatured,
    userFundingRequestAcceptedUnknown,
    userFundingRequestAcceptedIsraeli,
    userFundingRequestAcceptedForeign,
    userFundingRequestAcceptedZeroAmount,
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
};
