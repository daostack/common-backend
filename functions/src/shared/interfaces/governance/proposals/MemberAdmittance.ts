import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { MemberAdmittanceArgs } from "../../../schemas/governance/memberAdmittance"

export interface MemberAdmittance extends BaseProposal {
    data: {
        args: MemberAdmittanceArgs
    },
    type: PROPOSALS.MEMBER_ADMITTANCE,
    local: {
        defaultCircle: string
        optimisticAdmittance: boolean
    }
}
