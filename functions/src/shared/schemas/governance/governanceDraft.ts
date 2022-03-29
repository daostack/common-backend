import { object, number, string, array, boolean, mixed, date, InferType } from 'yup';
import { ACTIONS } from '../../enums/governance/ACTIONS';
import { PROPOSALS } from '../../enums/governance/PROPOSALS';
import { CONSEQUENCES } from '../../enums/governance/CONSEQUENCES';
import { MATH } from '../../enums/MATH';

// Used only to validate governance creation arguments

const globalProposalRules = object({
    duration: number().required(),
    quorum: array(object(
        { circle: string(), weight: number().required().min(0).max(100) }
    ).required()).required(),
    forMin: number().min(0).max(100).required(),
    againstMax: number().min(0).max(100).required()
})

const memberAdmittance = object({
    global: globalProposalRules.required(),
    limitations: object({}).required()
})

const reputation = object({
    contribution: number().min(0),
    tokens: number().min(0),
    posts: number().min(0),
    discussion: number().min(0),
    successfulInvitations: number().min(0),
    failedVoting: number().min(0),
    successfulVoting: number().min(0),
    timeInCommon: date()
})

const circle = object({
    name: string().required(),
    reputation: reputation.required(),
    allowedActions: object({ [typeof ACTIONS]: boolean().oneOf([true]) }).required(),
    allowedProposals: object({ [typeof PROPOSALS]: boolean().oneOf([true]) }).required()
})

const unstructuredRule = object({
    title: string().required(),
    definition: string().required()
})

const consequence = object({
    tokens: number().required(),
    action: mixed<MATH>().oneOf(Object.values(MATH))
})

/**
 * circles & consequences might have unknown keys, 
 * they will be accepted as arrays, validated,
 * and transformed to objects before adding to db 
 */
export const governanceSchema = object({
    actions: object({ [typeof ACTIONS]: boolean().oneOf([true]) }).required(),

    proposals: object({ [PROPOSALS.MEMBER_ADMITTANCE]: memberAdmittance }).required(),

    circles: array(circle).required(),

    unstructuredRules: array().of(unstructuredRule).required(),

    consequences: object({ [typeof CONSEQUENCES]: consequence }).required(),

    commonId: string().required(),

    tokenPool: number().required()
})

export type GovernanceDraft = InferType<typeof governanceSchema>;
