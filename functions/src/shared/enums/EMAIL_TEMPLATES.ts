import { approvePayout } from '../../notification/email/templates/approvePayout';
import { userCommonCreated } from '../../notification/email/templates/userCommonCreated';
import { userJoinedSuccess } from '../../notification/email/templates/userJoinedSuccess';
import { adminPayInSuccess } from '../../notification/email/templates/adminPayInSuccess';
import { adminCommonCreated } from '../../notification/email/templates/adminCommonCreated';
import { userCommonFeatured } from '../../notification/email/templates/userCommonFeatured';
import { requestToJoinSubmitted } from '../../notification/email/templates/requestToJoinSubmitted';
import { proposerFundingRequestAcceptedUnknown } from '../../notification/email/templates/proposerFundingRequestAcceptedUnknown';
import { proposerFundingRequestAcceptedIsraeli } from '../../notification/email/templates/proposerFundingRequestAcceptedIsraeli';
import { proposerFundingRequestAcceptedForeign } from '../../notification/email/templates/proposerFundingRequestAcceptedForeign';
import { proposerFundingRequestAcceptedZeroAmount } from '../../notification/email/templates/proposerFundingRequestAcceptedZeroAmount';
import { commonOwnerFundingRequestAcceptedUnknown } from '../../notification/email/templates/commonOwnerFundingRequestAcceptedUnknown';
import { commonOwnerFundingRequestAcceptedIsraeli } from '../../notification/email/templates/commonOwnerFundingRequestAcceptedIsraeli';
import { commonOwnerFundingRequestAcceptedForeign } from '../../notification/email/templates/commonOwnerFundingRequestAcceptedForeign';
import { commonOwnerFundingRequestAcceptedZeroAmount } from '../../notification/email/templates/commonOwnerFundingRequestAcceptedZeroAmount';
import { userJoinedButFailedPayment } from '../../notification/email/templates/userJoinedButFailedPayment';
import { adminFundingRequestAccepted } from '../../notification/email/templates/adminFundingRequestAccepted';
import { adminPreauthorizationFailed } from '../../notification/email/templates/adminPreauthorizationFailed';
import { adminJoinedButPaymentFailed } from '../../notification/email/templates/adminJoinedButFailedPayment';
import { subscriptionCanceled } from '../../notification/email/templates/subscriptionCanceled';
import { subscriptionChargeFailed } from '../../notification/email/templates/subscriptionChargeFailed';
import { subscriptionCharged } from '../../notification/email/templates/subscriptionCharged';
import { userFundingRequestAcceptedInsufficientFunds } from '../../notification/email/templates/userFundingRequestAcceptedInsufficientFunds';
import { adminContentReported } from '../../notification/email/templates/adminContentReported';

export const EMAIL_TEMPLATES = {
    requestToJoinSubmitted,
    adminCommonCreated,
    adminFundingRequestAccepted,
    adminPreauthorizationFailed,
    userCommonCreated,
    userCommonFeatured,
    proposerFundingRequestAcceptedUnknown,
    proposerFundingRequestAcceptedIsraeli,
    proposerFundingRequestAcceptedForeign,
    proposerFundingRequestAcceptedZeroAmount,
    commonOwnerFundingRequestAcceptedUnknown,
    commonOwnerFundingRequestAcceptedIsraeli,
    commonOwnerFundingRequestAcceptedForeign,
    commonOwnerFundingRequestAcceptedZeroAmount,
    userJoinedButFailedPayment,
    userJoinedSuccess,
    adminJoinedButPaymentFailed,
    adminPayInSuccess,
    approvePayout,
    subscriptionCanceled,
    subscriptionCharged,
    subscriptionChargeFailed,
    userFundingRequestAcceptedInsufficientFunds,
    adminContentReported
};
