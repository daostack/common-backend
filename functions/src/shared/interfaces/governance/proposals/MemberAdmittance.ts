import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { MemberAdmittanceArgs } from "../../../schemas/governance/memberAdmittance"
import { Timestamp } from 'firebase-admin/firestore'
import { Price } from "../../../schemas/price"

export interface MemberAdmittance extends BaseProposal {
    data: {
        votingExpiresOn: Timestamp | null
        discussionExpiresOn: Timestamp | null
        args: MemberAdmittanceArgs
        paymentId?: string
    },
    type: PROPOSALS.MEMBER_ADMITTANCE,
    local: {
        defaultCircle: string
        optimisticAdmittance: boolean
    },
    limitations: {
        minFeeOneTime: Price | null
        minFeeMonthly: Price | null
        paymentMustGoThrough: boolean
    }
}
