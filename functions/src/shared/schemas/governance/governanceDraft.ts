import { object, number, string, array, mixed, boolean } from 'yup';
import { ACTIONS } from '../../enums/governance/ACTIONS';
import { PROPOSALS } from '../../enums/governance/PROPOSALS';
import { CONSEQUENCES } from '../../enums/governance/CONSEQUENCES';
import { MATH } from '../../enums/MATH';
import { FUNDING_TYPES } from '../../interfaces/governance/proposals/FundsRequest';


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
    duration: number().required(),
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
    assignProposalDefinition: assignCircleProposalDefinition.required(),
    removeProposalDefinition: removeCircleProposalDefinition.required()
}).strict(true).noUnknown(true)




const action = object({
    cost: number().required()
}).default(undefined).strict(true).noUnknown(true)

const actions = object({
    [ACTIONS.CREATE_PROPOSAL]: action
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

const fundsRequestProposal = object({
    global: globalProposalRules.required(),
    local: object({
        allowedPaymentTypes: object({
            [FUNDING_TYPES.MONTHLY]: boolean().required(),
            [FUNDING_TYPES.SINGLE]: boolean().required()
        }).required()
    }).required(),
    limitations: object({
        minAmount: number().min(0),
        maxAmount: number().min(0)
    }).required()
}).default(undefined).strict(true).noUnknown(true)

const proposals = object({
    [PROPOSALS.MEMBER_ADMITTANCE]: memberAdmittanceProposal,
    [PROPOSALS.FUNDS_ALLOCATION]: fundsAllocationProposal,
    [PROPOSALS.FUNDS_REQUEST]: fundsRequestProposal
}).strict(true).noUnknown(true)




const consequence = object({
    tokens: number().min(0).required(),
    action: mixed<MATH>().oneOf(Object.values(MATH)).required()
}).default(undefined).strict(true).noUnknown(true)

const consequences = object({
    [CONSEQUENCES.SUCCESSFUL_INVITATION]: consequence
}).strict(true).noUnknown(true);




const unstructuredRule = object({
    title: string().required(),
    definition: string().required()
}).strict(true).noUnknown(true)




export const governanceSchema = object({
    circles: array().of(circle).min(1).max(32).required(),

    actions: actions.required(),

    proposals: proposals.required(),

    consequences: consequences.required(),

    unstructuredRules: array().of(unstructuredRule).required(),

    tokenPool: number().min(0).required(),

    commonId: string().uuid().required()
}).strict(true).noUnknown(true)
