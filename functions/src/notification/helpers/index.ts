import { env } from '../../shared/configs/env';
import { EMAIL_RECIPIENT } from '../../shared/enums/EMAIL_RECIPIENT';

export const getFundingRequestAcceptedTemplate = (recipient: EMAIL_RECIPIENT, country: string, amount: number): string => {
  switch(recipient) {
    case EMAIL_RECIPIENT.PROPOSAL_OWNER: return amount
                                                ? (!country)
                                                    ? 'proposerFundingRequestAcceptedUnknown'
                                                    : (
                                                      (country === 'IL')
                                                        ? 'proposerFundingRequestAcceptedIsraeli'
                                                        : 'proposerFundingRequestAcceptedForeign'
                                                    )
                                                : 'proposerFundingRequestAcceptedZeroAmount';
    case EMAIL_RECIPIENT.COMMON_OWNER: return amount
                                              ? (!country)
                                                  ? 'commonOwnerFundingRequestAcceptedUnknown'
                                                  : (
                                                    (country === 'IL')
                                                      ? 'commonOwnerFundingRequestAcceptedIsraeli'
                                                      : 'commonOwnerFundingRequestAcceptedForeign'
                                                  )
                                              : 'commonOwnerFundingRequestAcceptedZeroAmount';
    default: return;
  }
};

//indication the email was sent from staging
export const testFlag = (): string => env.environment === 'staging' || env.environment === 'dev' ? '[TEST] ' : '';
