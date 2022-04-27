import { BaseProposal } from "./BaseProposal"


export interface MemberAdmittanceArgs {
    readonly userId: string
    readonly proposerId: string
    readonly commonId: string
    circle?: string
}

export interface MemberAdmittance extends BaseProposal {
    args: MemberAdmittanceArgs
    local: {
        defaultCircle: string
        optimisticAdmittance: boolean
    }
}
