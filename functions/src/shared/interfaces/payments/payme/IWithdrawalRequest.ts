import { CURRENCIES } from "../../../enums/CURRENCIES";

export interface IWithdrawalRequest {
    payme_client_key: string
    seller_payme_id: string
    withdrawal_currency: CURRENCIES
    language: string
}
