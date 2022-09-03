import { InferType } from "yup";
import { basicArgsProposal } from "./basicArgsProposal";

export const memberAdmittanceArgs = basicArgsProposal.shape({})

export type MemberAdmittanceArgs = InferType<typeof memberAdmittanceArgs>