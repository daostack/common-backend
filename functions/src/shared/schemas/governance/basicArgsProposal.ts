import { string, array, object } from 'yup';

const link = object({
    title: string().required(),
    value: string().required()
}).noUnknown().strict(true).default(null)

export const basicArgsProposal = object({
    commonId: string().uuid().required(),

    proposerId: string().required(),

    title: string().default('').required(),

    description: string().default('').required(),

    images: array().of(link).required(),

    files: array().of(link).required(),

    links: array().of(link).required()
});

export interface BasicArgsProposal {
    readonly commonId: string

    readonly proposerId: string

    title: string

    description: string

    images: { title: string, value: string }[]

    files: { title: string, value: string }[]

    links: {
        title: string
        value: string
    }[]
}