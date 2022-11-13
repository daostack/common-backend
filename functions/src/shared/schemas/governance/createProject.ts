import { array, object, InferType, string } from 'yup'
import { createSubCommon } from '../createSubCommon'
import { createCircleActionArgs } from './createCircle'

export const createProjectActionArgs = object({

    circleDefinition: createCircleActionArgs.required(),

    subcommonDefinition: createSubCommon.required(),

    commonMembersToAdd: array().of(string().uuid().defined()).default([]),

    commonId: string().uuid().required(),

    userId: string().uuid().required()
}).noUnknown()

export type CreateProjectActionArgs = InferType<typeof createProjectActionArgs> 