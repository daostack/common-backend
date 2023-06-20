export type PaymentFailureResponseCodes =
  | "payment_failed"
  | "card_not_honored"
  | "payment_not_supported_by_issuer"
  | "payment_not_funded"
  | "card_invalid"
  | "card_limit_violated"
  | "payment_denied"
  | "payment_fraud_detected"
  | "credit_card_not_allowed"
  | "payment_stopped_by_issuer"
  | "card_account_ineligible";
