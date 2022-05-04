import { BaseAction } from "./BaseAction";
import { PROPOSALS } from "../../../enums/governance/PROPOSALS";
import { MemberAdmittanceArgs } from "../../../schemas/governance/memberAdmittance";
import { FundsRequestArgs } from "../proposals/FundsRequest";
import { FundsAllocationArgs } from "../../../schemas/governance/fundsAllocation";


export interface CreateProposal extends BaseAction {
    proposal: PROPOSALS,
    [PROPOSALS.MEMBER_ADMITTANCE]: MemberAdmittanceArgs
    [PROPOSALS.FUNDS_ALLOCATION]: FundsAllocationArgs
    [PROPOSALS.FUNDS_REQUEST]: FundsRequestArgs
    // cont for each proposal type
}