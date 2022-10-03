import { object, string, array, InferType, number } from 'yup';
import { actions } from './actions';
import {
    allowedProposals,
    assignCircleProposalDefinition,
    removeCircleProposalDefinition,
    reputation
} from './proposals';


export const circle = object({
    name: string().required(),
    reputation: reputation.required(),
    allowedActions: actions.required(),
    allowedProposals: allowedProposals.required(),
    assignProposalDefinition: assignCircleProposalDefinition.default(undefined).optional(),
    removeProposalDefinition: removeCircleProposalDefinition.default(undefined).optional(),
    hierarchy: object({
        tier: number().integer().min(0).required(),
        exclusions: array().of(number().integer().min(0).required()).default([])
    }).nullable()
}).noUnknown(true)

export const circles = array().of(circle).min(1).max(32).required()

export interface Circle extends InferType<typeof circle> { }

export interface Circles extends InferType<typeof circles> { }
