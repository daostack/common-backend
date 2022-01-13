import { env } from '../../shared/configs/env';
import { EMAIL_RECIPIENT } from '../../shared/enums/EMAIL_RECIPIENT';

export const getFundingRequestAcceptedTemplate = (recipient: EMAIL_RECIPIENT, country?: string): string => {
  switch(recipient) {
    case EMAIL_RECIPIENT.PROPOSAL_OWNER: return (country === 'IL')
                                                ? 'proposerFundingRequestAcceptedIsraeli'
                                                : 'proposerFundingRequestAcceptedForeign';
    case EMAIL_RECIPIENT.COMMON_OWNER: return (country === 'IL')
                                              ? 'commonOwnerFundingRequestAcceptedIsraeli'
                                              : 'commonOwnerFundingRequestAcceptedForeign';
    default: return;
  }
};

//indication the email was sent from staging
export const testFlag = (): string => env.environment === 'staging' || env.environment === 'dev' ? '[TEST] ' : '';
