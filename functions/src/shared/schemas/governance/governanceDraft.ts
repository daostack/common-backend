import { object, number, string, array, boolean, InferType } from 'yup';
import { ACTIONS } from '../../enums/governance/ACTIONS';
import { PROPOSALS } from '../../enums/governance/PROPOSALS';


// Used only to validate governance creation arguments

export const reputation = object({
    contribution: number().min(0),
    tokens: number().min(0),
    posts: number().min(0),
    discussion: number().min(0),
    successfulInvitations: number().min(0),
    failedVoting: number().min(0),
    successfulVoting: number().min(0),
    timeInCommon: number().min(0)
}).noUnknown(true)

export const weight = object({
    circles: array().of(number().min(0).max(31).required()).min(1).required(),
    value: number().min(0).max(100).required()
}).noUnknown(true);

export const globalProposalRules = object({
    votingDuration: number().min(0).required(),
    discussionDuration: number().min(0).required(),
    weights: array().of(weight).min(1).required(),
    quorum: number().min(0).max(100).required(),
    minApprove: number().min(0).max(100).required(),
    maxReject: number().min(0).max(100).required()
}).noUnknown(true)

export const assignCircleProposalDefinition = object({
    global: globalProposalRules.required(),
    local: object({}).required(),
    limitations: object({}).required()
}).default(undefined).noUnknown(true)

export const removeCircleProposalDefinition = object({
    global: globalProposalRules.required(),
    local: object({}).required(),
    limitations: object({}).required()
}).default(undefined).noUnknown(true)

export const fundsAllocationProposal = object({
    global: globalProposalRules.required(),
    local: object({}).required(),
    limitations: object({}).required()
}).default(undefined).noUnknown(true)

export const memberAdmittanceProposal = object({
    global: globalProposalRules.required(),
    local: object({ defaultCircle: number().min(0).max(31).required(), optimisticAdmittance: boolean() }).required(),
    limitations: object({}).required()
}).default(undefined).noUnknown(true)

export const surveyProposal = object({
    global: globalProposalRules.required(),
    local: object({}).required(),
    limitations: object({}).required()
}).default(undefined).noUnknown(true)

export const circleIndex = number().integer().min(0).max(31)

export const circleIndexes = array()
    .of(circleIndex.required())
    .test('unique', 'circle indexes must be unique', (array) => {
        if (array) return array.length === new Set(array).size
        else return true
    })
    .max(32)

export const actions = object({
    [ACTIONS.CREATE_PROPOSAL]: boolean().isTrue(),
    [ACTIONS.CREATE_MESSAGE]: boolean().isTrue(),
    [ACTIONS.REPORT_PROPOSAL]: boolean().isTrue(),
    [ACTIONS.CREATE_VOTE]: boolean().isTrue(),
    [ACTIONS.REPORT_MESSAGE]: boolean().isTrue(),
    [ACTIONS.DELETE_MESSAGE]: boolean().isTrue(),
    [ACTIONS.CREATE_DISCUSSION]: boolean().isTrue(),
    [ACTIONS.REPORT_DISCUSSION]: boolean().isTrue(),
    [ACTIONS.DELETE_DISCUSSION]: boolean().isTrue(),
    [ACTIONS.CONTRIBUTE]: boolean().isTrue(),
    [ACTIONS.RECEIVE_FUNDS]: boolean().isTrue(),
    [ACTIONS.RECEIVE_REPORT_MESSAGE_NOTIFICATION]: boolean().isTrue(),
    [ACTIONS.RECEIVE_REPORT_DISCUSSION_NOTIFICATION]: boolean().isTrue(),
    [ACTIONS.RECEIVE_REPORT_PROPOSAL_NOTIFICATION]: boolean().isTrue(),
    [ACTIONS.HIDE_OR_UNHIDE_DISCUSSION]: boolean().isTrue(),
    [ACTIONS.HIDE_OR_UNHIDE_MESSAGE]: boolean().isTrue(),
    [ACTIONS.HIDE_OR_UNHIDE_PROPOSAL]: boolean().isTrue()
}).noUnknown(true);

export const allowedProposals = object({
    [PROPOSALS.MEMBER_ADMITTANCE]: boolean().isTrue(),
    [PROPOSALS.FUNDS_ALLOCATION]: boolean().isTrue(),
    [PROPOSALS.ASSIGN_CIRCLE]: circleIndexes,
    [PROPOSALS.REMOVE_CIRCLE]: circleIndexes,
    [PROPOSALS.SURVEY]: boolean().isTrue(),
}).noUnknown(true)

export const circle = object({
    name: string().required(),
    reputation: reputation.required(),
    allowedActions: actions.required(),
    allowedProposals: allowedProposals.required(),
    assignProposalDefinition: assignCircleProposalDefinition,
    removeProposalDefinition: removeCircleProposalDefinition
}).noUnknown(true)

export const circles = array().of(circle).min(1).max(32).required()

export const proposals = object({
    [PROPOSALS.MEMBER_ADMITTANCE]: memberAdmittanceProposal,
    [PROPOSALS.FUNDS_ALLOCATION]: fundsAllocationProposal,
    [PROPOSALS.SURVEY]: surveyProposal,
}).noUnknown(true)

export const unstructuredRule = object({
    title: string().required(),
    definition: string().required()
}).noUnknown(true)

export const governanceSchema = object({
    circles: circles.required(),

    actions: actions.required(),

    proposals: proposals.required(),

    unstructuredRules: array().of(unstructuredRule).min(1).max(32).required(),
}).noUnknown(true)



export type Reputation = InferType<typeof reputation>

export type Weight = InferType<typeof weight>

export type GlobalProposalRules = InferType<typeof globalProposalRules>

export type AssignCircleProposalDefinition = InferType<typeof assignCircleProposalDefinition>

export type RemoveCircleProposalDefinition = InferType<typeof removeCircleProposalDefinition>

export type FundsAllocationProposal = InferType<typeof fundsAllocationProposal>

export type MemberAdmittanceProposal = InferType<typeof memberAdmittanceProposal>

export type SurveyProposal = InferType<typeof surveyProposal>

export type CircleIndex = InferType<typeof circleIndex>

export type CircleIndexes = InferType<typeof circleIndexes>

export type Actions = InferType<typeof actions>

export type AllowedProposals = InferType<typeof allowedProposals>

export type Circle = InferType<typeof circle>

export type Circles = InferType<typeof circles>

export type Proposals = InferType<typeof proposals>

export type UnstructuredRule = InferType<typeof unstructuredRule>

export type GovernanceSchema = InferType<typeof governanceSchema>
