import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseEntity } from "../../BaseEntity"
import { FundsAllocation } from "./FundsAllocation";
import { MemberAdmittance } from "./MemberAdmittance"
import { AssignCircle } from "./AssignCircle"
import { RemoveCircle } from "./RemoveCircle"
import { BasicArgsProposal } from '../../../schemas/governance/basicArgsProposal'
import { CircleIndex } from '../Circles'
import { Survey } from "./Survey";

export type ProposalInProgressKeys =
    'data' |
    'state' |
    'votes' |
    'type' |
    'approvalDate' |
    'moderation' |
    'discussionId' |
    keyof BaseEntity |
    keyof BasicArgsProposal;

/**
 * Rules derived from Governance collection based on proposal keys
 */

export type GovDefinitionMemberAdmittance = Omit<MemberAdmittance, ProposalInProgressKeys>
export type GovDefinitionSurvey = Omit<Survey, ProposalInProgressKeys>
export type GovDefinitionFundsAllocation = Omit<FundsAllocation, ProposalInProgressKeys>
export type GovDefinitionAssignCircle = Omit<AssignCircle, ProposalInProgressKeys>
export type GovDefinitionRemoveCircle = Omit<RemoveCircle, ProposalInProgressKeys>

export interface Proposals {
    [PROPOSALS.MEMBER_ADMITTANCE]: Omit<MemberAdmittance, ProposalInProgressKeys>
    [PROPOSALS.SURVEY]: Omit<Survey, ProposalInProgressKeys>
    [PROPOSALS.FUNDS_ALLOCATION]: Omit<FundsAllocation, ProposalInProgressKeys>
    [PROPOSALS.ASSIGN_CIRCLE]: { [K in CircleIndex]?: Omit<AssignCircle, ProposalInProgressKeys> }
    [PROPOSALS.REMOVE_CIRCLE]: { [K in CircleIndex]?: Omit<RemoveCircle, ProposalInProgressKeys> }
    // Expended for each proposal
}