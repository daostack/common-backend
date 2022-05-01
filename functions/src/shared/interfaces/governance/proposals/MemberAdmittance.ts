import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { BasicArgsProposal } from "../../../schemas/governance/basicArgsProposal"

export interface MemberAdmittanceArgs extends BasicArgsProposal {
    readonly proposerId: string
    readonly commonId: string
    circle?: string
}


export interface MemberAdmittance extends BaseProposal {
    data: { args: MemberAdmittanceArgs },
    type: PROPOSALS.MEMBER_ADMITTANCE,
    local: {
        defaultCircle: string
        optimisticAdmittance: boolean
    }
}
