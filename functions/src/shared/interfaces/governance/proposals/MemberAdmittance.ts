import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseProposal } from "./BaseProposal"
import { MemberAdmittanceArgs } from "../../../schemas/governance/memberAdmittance"
import { firestore } from "firebase-admin"
import { circleIndex } from "../Circles"

export interface MemberAdmittance extends BaseProposal {
    data: {
        expiresOn: firestore.Timestamp
        args: MemberAdmittanceArgs
    },
    type: PROPOSALS.MEMBER_ADMITTANCE,
    local: {
        defaultCircle: circleIndex
        optimisticAdmittance: boolean
    }
}
