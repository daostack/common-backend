import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { MemberAdmittance } from "./MemberAdmittance"


export interface Proposals {
    [PROPOSALS.MEMBER_ADMITTANCE]: MemberAdmittance
    // Expended for each proposal
}