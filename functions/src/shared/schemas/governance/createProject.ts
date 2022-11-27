import { array, object, InferType, string } from 'yup'
import { createSubCommon } from '../createSubCommon'
import { createCircleActionArgs } from './createCircle'

export const createProjectActionArgs = object({

    newCircleArgs: createCircleActionArgs.pick([
        'circleDefinition',
        'existingCircleChanges',
        'includeInProposals'
    ]).required(),

    subcommonDefinition: createSubCommon.pick([
        'name',
        'byline',
        'description',
        'image',
        'links',
        'unstructuredRules',
        'gallery',
        'video',
        'tags'
    ]).required(),

    commonMembersToAdd: array().of(string().uuid().defined()).default([]),

    commonId: string().uuid().required(),

    userId: string().required()
}).noUnknown()

export type CreateProjectActionArgs = InferType<typeof createProjectActionArgs>