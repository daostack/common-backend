import { string, array, object } from 'yup';

export const basicArgsProposal = object({
    commonId: string().uuid().required(),

    proposerId: string().required(),

    title: string().default('').required(),

    description: string().default('').required(),

    images: array().of(string()).required(),

    files: array().of(string()).required(),

    links: array().of(string()).required()
});

export interface BasicArgsProposal {
    readonly commonId: string

    readonly proposerId: string

    title: string

    description: string

    images: string[]

    files: string[]

    links: string[]
}