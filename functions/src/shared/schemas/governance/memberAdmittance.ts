import { InferType, number } from "yup";
import { basicArgsProposal } from "./basicArgsProposal";

export const memberAdmittanceArgs = basicArgsProposal.shape({
    feeOneTime: number().integer().min(0),
    feeMonthly: number().integer().min(0)
})

export type MemberAdmittanceArgs = InferType<typeof memberAdmittanceArgs>