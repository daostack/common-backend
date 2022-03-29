import { BaseProposal } from "./BaseProposal"


export interface MemberAdmittanceArgs {
    userId: string
    role: string
}

export interface MemberAdmittance extends BaseProposal {
    limitations: Record<string, unknown>,
    args: MemberAdmittanceArgs
}
