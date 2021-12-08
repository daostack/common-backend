import { paymePayInProvider } from "../../../providers/payme/payIn"

// external API calls and DB functions are coordinated here (business logic)
export const createPaymentPage = async (body) => {
    return await paymePayInProvider.createPaymentPage(body)
}