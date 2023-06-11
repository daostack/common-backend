import { object, InferType, array, string } from 'yup'
import { actions } from './actions'
import { circle, circles } from './circles'
import { proposals } from './proposals'
import { discussions } from './discussions'

// Used only to validate governance creation arguments
export const governanceTemplate = object({
    circles: circles.required(),

    actions: actions.required(),

    proposals: proposals.required(),

    discussions: discussions.required(),
}).noUnknown(true)

export interface GovernanceTemplate extends InferType<typeof governanceTemplate> {}

export const editGovernanceTemplate = object({
    circles: array()
        .of(circle.shape({ id: string().required() }))
        .min(1)
        .max(32)
        .required(),
    actions: actions.required(),
    proposals: proposals.required(),
    discussions: discussions.required(),
}).noUnknown(true)

export interface EditGovernanceTemplate extends InferType<typeof editGovernanceTemplate> {}
