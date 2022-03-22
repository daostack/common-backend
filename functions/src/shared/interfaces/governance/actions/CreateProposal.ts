import { BaseAction } from "./BaseAction";
import { PROPOSALS } from "../../../enums/governance/PROPOSALS";
import { MemberAdmittanceArgs } from "../proposals/MemberAdmittance";


export interface CreateProposal extends BaseAction {
    proposal: PROPOSALS,
    [PROPOSALS.MEMBER_ADMITTANCE]: MemberAdmittanceArgs
    // cont for each proposal type
}