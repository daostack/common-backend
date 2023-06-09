import { boolean, InferType, number } from "yup";
import { price } from "../price";
import { basicArgsProposal } from "./basicArgsProposal";

export const memberAdmittanceArgs = basicArgsProposal.shape({
    feeOneTime: price.shape({ amount: number().min(500).required() }).nullable(),
    feeMonthly: price.shape({ amount: number().min(500).required() }).nullable(),
    fromSupportersFlow: boolean().default(false),
    receiveEmails: boolean().default(false),
    userWhatsapp: boolean().default(false)
})

export type MemberAdmittanceArgs = InferType<typeof memberAdmittanceArgs>