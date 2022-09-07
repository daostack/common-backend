import { paymePayInProvider } from "../payments/providers/payme/payIn";
import { CURRENCIES } from "../shared/enums/CURRENCIES";


const test = async () => {

    const body = {
        capture_buyer: 1,
        currency: CURRENCIES.ILS,
        product_name: "Contribution to Common",
        sale_callback_url: "https://us-central1-common-staging-50741.cloudfunctions.net/payments/payme/payin/update-payment-status?saveCard=1&contributionType=one-time",
        sale_price: 2000,
        sale_return_url: "https://storage.googleapis.com/common-daostack.appspot.com/public_img/payment_loader.html",
        seller_payme_id: "MPL16390-40025SEU-6VTSND35-8HMZHG6T",
        transaction_id: "ca789f3c-16ac-472f-b9f8-d54138b213d2"
    }

    const res = await paymePayInProvider.createPaymentPage(body);

    console.log(res)

}

test()