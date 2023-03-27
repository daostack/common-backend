import { PROPOSALS } from "../../../enums/governance/PROPOSALS"
import { BaseEntity } from "../../BaseEntity"
import { FundsAllocation } from "./FundsAllocation";
import { MemberAdmittance } from "./MemberAdmittance"
import { AssignCircle } from "./AssignCircle"
import { RemoveCircle } from "./RemoveCircle"
import { BasicArgsProposal } from '../../../schemas/governance/basicArgsProposal'
import { Survey } from "./Survey";
import { CreateCircle } from "./CreateCircle";
import { DeleteCommon } from "./DeleteCommon";

export * from "./MemberAdmittance";
export { CalculatedVotes } from "./BaseProposal";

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


export type GovDefinitionMemberAdmittance = Omit<MemberAdmittance, ProposalInProgressKeys>
export type GovDefinitionSurvey = Omit<Survey, ProposalInProgressKeys>
export type GovDefinitionFundsAllocation = Omit<FundsAllocation, ProposalInProgressKeys>
export type GovDefinitionAssignCircle = Omit<AssignCircle, ProposalInProgressKeys>
export type GovDefinitionRemoveCircle = Omit<RemoveCircle, ProposalInProgressKeys>
export type GovDefinitionCreateCircle = Omit<CreateCircle, ProposalInProgressKeys>
export type GovDefinitionDeleteCommon = Omit<DeleteCommon, ProposalInProgressKeys>

/**
 * Rules derived from Governance collection based on proposal keys
 */
export interface Proposals {
    [PROPOSALS.MEMBER_ADMITTANCE]: GovDefinitionMemberAdmittance
    [PROPOSALS.SURVEY]: GovDefinitionSurvey
    [PROPOSALS.FUNDS_ALLOCATION]: GovDefinitionFundsAllocation
    [PROPOSALS.CREATE_CIRCLE]: GovDefinitionCreateCircle
    [PROPOSALS.DELETE_COMMON]: GovDefinitionDeleteCommon
    [PROPOSALS.ASSIGN_CIRCLE]: Partial<Record<string, GovDefinitionAssignCircle>>
    [PROPOSALS.REMOVE_CIRCLE]: Partial<Record<string, GovDefinitionRemoveCircle>>
    // Expended for each proposal
}