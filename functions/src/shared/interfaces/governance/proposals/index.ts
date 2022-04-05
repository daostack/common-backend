import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { MemberAdmittance } from "./MemberAdmittance"


export interface Proposals {
    [PROPOSALS.MEMBER_ADMITTANCE]: Omit<MemberAdmittance, 'args'>
    // Expended for each proposal
}