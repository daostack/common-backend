import { BaseAction } from "./BaseAction";
import { PROPOSALS } from "../../../enums/governance/PROPOSALS";
import { MemberAdmittanceArgs } from "../proposals/MemberAdmittance";
import { FundsRequestArgs } from "../proposals/FundsRequest";


export interface CreateProposal extends BaseAction {
    proposal: PROPOSALS,
    [PROPOSALS.MEMBER_ADMITTANCE]: MemberAdmittanceArgs
    [PROPOSALS.FUNDS_REQUEST]: FundsRequestArgs
    // cont for each proposal type
}