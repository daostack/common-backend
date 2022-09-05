import { object, number, string, array, InferType } from 'yup';
import { actions } from './actions';
import { allowedProposals, assignCircleProposalDefinition, removeCircleProposalDefinition, reputation } from './proposals';



export const circleIndex = number().integer().min(0).max(31)

export const circleIndexes = array()
    .of(circleIndex.required())
    .test('unique', 'circle indexes must be unique', (array) => {
        if (array) return array.length === new Set(array).size
        else return true
    })
    .max(32)

export const circle = object({
    name: string().required(),
    reputation: reputation.required(),
    allowedActions: actions.required(),
    allowedProposals: allowedProposals.required(),
    assignProposalDefinition: assignCircleProposalDefinition.optional(),
    removeProposalDefinition: removeCircleProposalDefinition.optional()
}).noUnknown(true)

export const circles = array().of(circle).min(1).max(32).required()


export type CircleIndex = InferType<typeof circleIndex>

export type CircleIndexes = InferType<typeof circleIndexes>

export type Circle = InferType<typeof circle>

export type Circles = InferType<typeof circles>
