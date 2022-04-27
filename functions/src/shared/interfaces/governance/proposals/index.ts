import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseEntity } from "../../BaseEntity"
import { FundsRequest } from "./FundsRequest"
import { MemberAdmittance } from "./MemberAdmittance"

type ProposalInProgressKeys = 'args' | 'state' | 'votes' | 'type' | keyof BaseEntity;

/**
 * Rules derived from Governance collection based on proposal keys
 */
export interface Proposals {
    [PROPOSALS.MEMBER_ADMITTANCE]: Omit<MemberAdmittance, ProposalInProgressKeys>
    [PROPOSALS.FUNDS_REQUEST]: Omit<FundsRequest, ProposalInProgressKeys>
    // Expended for each proposal
}