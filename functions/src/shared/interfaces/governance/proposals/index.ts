import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { MemberAdmittance } from "./MemberAdmittance"

// args could be used in the future to set global limitations, for now it will be omitted from governance definition
// and used only for request validations
export interface Proposals {
    [PROPOSALS.MEMBER_ADMITTANCE]: Omit<MemberAdmittance, 'args'>
    // Expended for each proposal
}