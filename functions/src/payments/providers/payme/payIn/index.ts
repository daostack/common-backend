import { createPaymentPage } from "./createPaymentPage"
import { chargeBuyerToken } from "./chargeBuyerToken"
import { getPaymentFee } from "./getPaymentFee"
import { getBuyerToken } from "./getBuyerToken"
import { getPayment } from "./getPayment"

export const paymePayInProvider = {
    createPaymentPage,
    chargeBuyerToken,
    getPaymentFee,
    getBuyerToken,
    getPayment
}