import { object, InferType } from 'yup';
import { actions } from './actions';
import { circles } from './circles';
import { proposals } from './proposals';


// Used only to validate governance creation arguments
export const governanceTemplate = object({
    circles: circles.required(),

    actions: actions.required(),

    proposals: proposals.required(),
}).noUnknown(true)


export interface GovernanceTemplate extends InferType<typeof governanceTemplate> { }
