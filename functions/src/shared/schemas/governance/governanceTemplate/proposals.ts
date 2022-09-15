import { object, number, string, array, boolean, InferType } from 'yup';
import { PROPOSALS } from '../../../enums/governance/PROPOSALS';
import { price } from '../../price';

export const circleIndex = number().integer().min(0).max(31).defined()

export const circleIndexes = array()
    .of(circleIndex.required())
    .test('unique', 'circle indexes must be unique', (array) => {
        if (array) return array.length === new Set(array).size
        else return true
    })
    .min(1)
    .max(32)

export const circleIds = array()
    .of(string().uuid().required())
    .test('unique', 'circle ids must be unique', (array) => {
        if (array) return array.length === new Set(array).size
        else return true
    })
    .min(1)
    .max(32)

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
    circles: circleIndexes.required(),
    value: number().min(0).max(100).required()
}).noUnknown(true);

export const weightById = object({
    circles: circleIds.required(),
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
}).noUnknown(true)

export const removeCircleProposalDefinition = object({
    global: globalProposalRules.required(),
    local: object({}).required(),
    limitations: object({}).required()
}).noUnknown(true)

export const fundsAllocationProposal = object({
    global: globalProposalRules.required(),
    local: object({}).required(),
    limitations: object({}).required()
}).noUnknown(true)

export const memberAdmittanceProposal = object({
    global: globalProposalRules.required(),
    local: object({
        defaultCircle: circleIndex.required(),
        optimisticAdmittance: boolean()
    }).required(),
    limitations: object({
        minFeeOneTime: price.shape({ amount: number().min(500).required() }).nullable(),
        minFeeMonthly: price.shape({ amount: number().min(500).required() }).nullable(),
        paymentMustGoThrough: boolean().required()
    }).required()
}).noUnknown(true)

export const surveyProposal = object({
    global: globalProposalRules.required(),
    local: object({}).required(),
    limitations: object({}).required()
}).noUnknown(true)

export const deleteCommonProposal = object({
    global: globalProposalRules.required(),
    local: object({}).required(),
    limitations: object({}).required()
}).noUnknown(true)

export const createCircleProposal = object({
    global: globalProposalRules.required(),
    local: object({}).required(),
    limitations: object({}).required()
}).noUnknown(true)

export const proposals = object({
    [PROPOSALS.MEMBER_ADMITTANCE]: memberAdmittanceProposal.default(undefined).optional(),
    [PROPOSALS.FUNDS_ALLOCATION]: fundsAllocationProposal.default(undefined).optional(),
    [PROPOSALS.CREATE_CIRCLE]: createCircleProposal.default(undefined).optional(),
    [PROPOSALS.SURVEY]: surveyProposal.default(undefined).optional(),
    [PROPOSALS.DELETE_COMMON]: deleteCommonProposal.default(undefined).optional(),
}).noUnknown(true)

export const allowedProposals = object({
    [PROPOSALS.MEMBER_ADMITTANCE]: boolean().isTrue(),
    [PROPOSALS.FUNDS_ALLOCATION]: boolean().isTrue(),
    [PROPOSALS.CREATE_CIRCLE]: boolean().isTrue(),
    [PROPOSALS.ASSIGN_CIRCLE]: circleIndexes,
    [PROPOSALS.REMOVE_CIRCLE]: circleIndexes,
    [PROPOSALS.SURVEY]: boolean().isTrue(),
    [PROPOSALS.DELETE_COMMON]: boolean().isTrue(),
}).noUnknown(true)


export type Reputation = InferType<typeof reputation>

export type Weight = InferType<typeof weight>

export type WeightById = InferType<typeof weightById>

export type GlobalProposalRules = InferType<typeof globalProposalRules>

export type AssignCircleProposalDefinition = InferType<typeof assignCircleProposalDefinition>

export type RemoveCircleProposalDefinition = InferType<typeof removeCircleProposalDefinition>

export type FundsAllocationProposal = InferType<typeof fundsAllocationProposal>

export type MemberAdmittanceProposal = InferType<typeof memberAdmittanceProposal>

export type CreateCircleProposal = InferType<typeof createCircleProposal>

export type SurveyProposal = InferType<typeof surveyProposal>

export type DeleteCommonProposal = InferType<typeof deleteCommonProposal>

export type AllowedProposals = InferType<typeof allowedProposals>

export type Proposals = InferType<typeof proposals>

export type CircleIndex = InferType<typeof circleIndex>

export type CircleIndexes = InferType<typeof circleIndexes>

export type CircleIds = InferType<typeof circleIds>
