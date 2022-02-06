import { CURRENCIES } from "../../../enums/CURRENCIES";

export interface ITransferFundsRequest {
    payment: {
        method: string
        origin_seller_id: string
    },
    currency: CURRENCIES.ILS,
    sale_price: number,
    product_name: string,
    seller_payme_id: string
}
