import { InferType, number } from "yup";
import { price } from "../price";
import { basicArgsProposal } from "./basicArgsProposal";

export const memberAdmittanceArgs = basicArgsProposal.shape({
    feeOneTime: price.shape({ amount: number().min(500).required() }).required(),
    feeMonthly: price.shape({ amount: number().min(500).required() }).required()
})

export type MemberAdmittanceArgs = InferType<typeof memberAdmittanceArgs>