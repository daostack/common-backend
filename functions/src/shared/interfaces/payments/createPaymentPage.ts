export enum BIN_NUM {
    zero = 0,
    one = 1
}

export enum CURRENCY {
    ILS = 'ILS',
    USD = 'USD'
}

export interface GetSaleLinkPaymePayload {
    seller_payme_id: string //API key
    sale_price: number // price/100, ie 1,000 = 10
    currency: CURRENCY
    product_name: string
    transaction_id: string
    installments: 1
    capture_buyer: BIN_NUM, // create a token of buyer for future payments
    sale_callback_url: string
}