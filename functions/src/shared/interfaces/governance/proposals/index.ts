import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseEntity } from "../../BaseEntity"
import { FundsAllocation } from "./FundsAllocation";
// import { FundsRequest } from "./FundsRequest"
import { MemberAdmittance } from "./MemberAdmittance"
import { AssignCircle } from "./AssignCircle"
import { RemoveCircle } from "./RemoveCircle"
import { BasicArgsProposal } from '../../../schemas/governance/basicArgsProposal'
import { circleIndex } from '../Circles'
import { Survey } from "./Survey";

type ProposalInProgressKeys =
    'data' |
    'state' |
    'votes' |
    'type' |
    'approvalDate' |
    'moderation' |
    keyof BaseEntity |
    keyof BasicArgsProposal;

/**
 * Rules derived from Governance collection based on proposal keys
 */
export interface Proposals {
    [PROPOSALS.MEMBER_ADMITTANCE]: Omit<MemberAdmittance, ProposalInProgressKeys>
    [PROPOSALS.SURVEY]: Omit<Survey, ProposalInProgressKeys>
    // [PROPOSALS.FUNDS_REQUEST]: Omit<FundsRequest, ProposalInProgressKeys>
    [PROPOSALS.FUNDS_ALLOCATION]: Omit<FundsAllocation, ProposalInProgressKeys>
    [PROPOSALS.ASSIGN_CIRCLE]: { [K in circleIndex]: Omit<AssignCircle, ProposalInProgressKeys> }
    [PROPOSALS.REMOVE_CIRCLE]: { [K in circleIndex]: Omit<RemoveCircle, ProposalInProgressKeys> }
    // Expended for each proposal
}