import { string, array, object } from 'yup';

const link = object({
    title: string().required(),
    value: string().required()
}).noUnknown().strict(true)

export const basicArgsProposal = object({
    commonId: string().uuid().required(),

    proposerId: string().required(),

    title: string().default('').required(),

    description: string().default('').required(),

    images: array().of(link).default([]),

    links: array().of(link).default([]),

    files: array().of(link).default([])

});

export interface BasicArgsProposal {
    commonId: string

    proposerId: string

    title: string

    description: string

    images: { title: string, value: string }[]

    files: { title: string, value: string }[]

    links: { title: string, value: string }[]
}