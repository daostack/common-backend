import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { MemberAdmittanceArgs } from "../../../schemas/governance/memberAdmittance"
import { firestore } from "firebase-admin"
import { CircleIndex } from "../Circles"
import { Price } from "../../../schemas/price"

export interface MemberAdmittance extends BaseProposal {
    data: {
        votingExpiresOn: firestore.Timestamp | null
        discussionExpiresOn: firestore.Timestamp | null
        args: MemberAdmittanceArgs
        paymentId?: string
    },
    type: PROPOSALS.MEMBER_ADMITTANCE,
    local: {
        defaultCircle: CircleIndex
        optimisticAdmittance: boolean
    },
    limitations: {
        minFeeOneTime: Price | null
        minFeeMonthly: Price | null
        paymentMustGoThrough: boolean
    }
}
