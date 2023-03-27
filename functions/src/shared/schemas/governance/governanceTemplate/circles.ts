import { object, string, array, InferType, number } from 'yup';
import { CIRCLE_TYPES } from '../../../interfaces/governance/Circles';
import { actions } from './actions';
import {
    allowedProposals,
    assignCircleProposalDefinition,
    removeCircleProposalDefinition,
} from './proposals';


export const circle = object({
    name: string().required(),
    allowedActions: actions.required(),
    allowedProposals: allowedProposals.required(),
    assignProposalDefinition: assignCircleProposalDefinition.default(undefined).optional(),
    removeProposalDefinition: removeCircleProposalDefinition.default(undefined).optional(),
    hierarchy: object({
        tier: number().integer().min(0).required(),
        exclusions: array().of(number().integer().min(0).required()).default([])
    }).nullable(),
    type: string().oneOf(Object.values(CIRCLE_TYPES)).nullable()
}).noUnknown(true)

export const circles = array().of(circle).min(1).max(32).required()

export interface CircleCreate extends InferType<typeof circle> { }

export interface CirclesCreate extends InferType<typeof circles> { }
