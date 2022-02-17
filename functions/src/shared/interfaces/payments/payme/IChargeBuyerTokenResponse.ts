import { CURRENCIES } from "../../../enums/CURRENCIES";
import { SALE_STATUS, PAYME_STATUS } from "../../../enums/payme/STATUSES";

export interface IChargeBuyerTokenResponse {
  status_code: number;
  payme_sale_id: string;
  payme_sale_code: number;
  price: number;
  transaction_id: string;
  currency: CURRENCIES;
  sale_payment_method: string;
  status_error_code: number;
  status_error_details: string | null;
  redirect_url: null;
  transaction_cc_auth_number: number;
  payme_transaction_auth_number: number;
  sale_status: SALE_STATUS;
  payme_status: PAYME_STATUS;
  sale_created: Date;
  payme_sale_status: SALE_STATUS;
  is_token_sale: false;
  payme_signature: string;
  payme_transaction_id: string;
  payme_transaction_total: number;
  payme_transaction_card_brand: string;
  payme_transaction_voucher: number;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: number;
  buyer_card_mask: string;
  buyer_card_exp: number;
  buyer_card_is_foreign: boolean;
  buyer_social_id: number;
  installments: number;
  sale_paid_date: Date;
  sale_release_date: Date | null;
}
