import { paymePayInProvider } from "../payments/providers/payme/payIn";


const test = async () => {

    const validatedData = {
        "buyer_key": "BUYER163-9384952R-UVYJFPHB-WBZTSNJC",
        "seller_payme_id": "MPL16390-40025SEU-6VTSND35-8HMZHG6T",
        "market_fee": 0,
        "product_name": "Dead-Sea Guardians",
        "transaction_id": "47d1142c-8061-43e8-a061-d25046ce42d3",
        "currency": "ILS",
        "sale_price": 18000
    }

    const chargeBuyerTokenResponse = await paymePayInProvider.chargeBuyerToken(validatedData);

    console.log(chargeBuyerTokenResponse)

}

test()