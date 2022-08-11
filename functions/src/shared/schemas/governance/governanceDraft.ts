import { object, number, string, array, boolean } from 'yup';
import { ACTIONS } from '../../enums/governance/ACTIONS';
import { PROPOSALS } from '../../enums/governance/PROPOSALS';


// Used only to validate governance creation arguments

const reputation = object({
    contribution: number().min(0),
    tokens: number().min(0),
    posts: number().min(0),
    discussion: number().min(0),
    successfulInvitations: number().min(0),
    failedVoting: number().min(0),
    successfulVoting: number().min(0),
    timeInCommon: number().min(0)
}).strict(true).noUnknown(true)

const weight = object({
    circles: array().of(number().min(0).max(31)).min(1).required(),
    value: number().min(0).max(100).required()
}).strict(true).noUnknown(true);

const globalProposalRules = object({
    votingDuration: number().min(0).required(),
    discussionDuration: number().min(0).required(),
    weights: array().of(weight).min(1).required(),
    quorum: number().min(0).max(100).required(),
    minApprove: number().min(0).max(100).required(),
    maxReject: number().min(0).max(100).required()
}).strict(true).noUnknown(true)

const assignCircleProposalDefinition = object({
    global: globalProposalRules.required(),
    local: object({}).required(),
    limitations: object({}).required()
}).default(undefined).strict(true).noUnknown(true)

const removeCircleProposalDefinition = object({
    global: globalProposalRules.required(),
    local: object({}).required(),
    limitations: object({}).required()
}).default(undefined).strict(true).noUnknown(true)


const circle = object({
    name: string().required(),
    reputation: reputation.required(),
    allowedActions: object().required(),
    allowedProposals: object().required(),
    assignProposalDefinition: assignCircleProposalDefinition,
    removeProposalDefinition: removeCircleProposalDefinition
}).strict(true).noUnknown(true)



const actions = object({
    [ACTIONS.CREATE_PROPOSAL]: boolean().oneOf([true]),
    [ACTIONS.CREATE_MESSAGE]: boolean().oneOf([true]),
    [ACTIONS.REPORT_PROPOSAL]: boolean().oneOf([true]),
    [ACTIONS.CREATE_VOTE]: boolean().oneOf([true]),
    [ACTIONS.REPORT_MESSAGE]: boolean().oneOf([true]),
    [ACTIONS.DELETE_MESSAGE]: boolean().oneOf([true]),
    [ACTIONS.CREATE_DISCUSSION]: boolean().oneOf([true]),
    [ACTIONS.REPORT_DISCUSSION]: boolean().oneOf([true]),
    [ACTIONS.DELETE_DISCUSSION]: boolean().oneOf([true]),
    [ACTIONS.CONTRIBUTE]: boolean().oneOf([true]),
    [ACTIONS.RECEIVE_FUNDS]: boolean().oneOf([true]),
    [ACTIONS.RECEIVE_REPORT_MESSAGE_NOTIFICATION]: boolean().oneOf([true]),
    [ACTIONS.RECEIVE_REPORT_DISCUSSION_NOTIFICATION]: boolean().oneOf([true]),
    [ACTIONS.RECEIVE_REPORT_PROPOSAL_NOTIFICATION]: boolean().oneOf([true]),
    [ACTIONS.HIDE_OR_UNHIDE_DISCUSSION]: boolean().oneOf([true]),
    [ACTIONS.HIDE_OR_UNHIDE_MESSAGE]: boolean().oneOf([true]),
    [ACTIONS.HIDE_OR_UNHIDE_PROPOSAL]: boolean().oneOf([true])
}).strict(true).noUnknown(true);


const fundsAllocationProposal = object({
    global: globalProposalRules.required(),
    local: object({}).required(),
    limitations: object({}).required()
}).default(undefined).strict(true).noUnknown(true)

const memberAdmittanceProposal = object({
    global: globalProposalRules.required(),
    local: object({ defaultCircle: number().min(0).max(31).required(), optimisticAdmittance: boolean() }).required(),
    limitations: object({}).required()
}).default(undefined).strict(true).noUnknown(true)

const surveyProposal = object({
    global: globalProposalRules.required(),
    local: object({}).required(),
    limitations: object({}).required()
}).default(undefined).strict(true).noUnknown(true)

const proposals = object({
    [PROPOSALS.MEMBER_ADMITTANCE]: memberAdmittanceProposal,
    [PROPOSALS.FUNDS_ALLOCATION]: fundsAllocationProposal,
    [PROPOSALS.SURVEY]: surveyProposal,
}).strict(true).noUnknown(true)



export const unstructuredRule = object({
    title: string().required(),
    definition: string().required()
}).strict(true).noUnknown(true)



export const governanceSchema = object({
    circles: array().of(circle).min(1).max(32).required(),

    actions: actions.required(),

    proposals: proposals.required(),

    unstructuredRules: array().of(unstructuredRule).min(1).max(32).required(),
}).strict(true).noUnknown(true)
