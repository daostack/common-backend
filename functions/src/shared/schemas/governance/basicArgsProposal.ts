import { string, array, object } from 'yup';
import { Link, link } from '../link';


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

    images: Link[]

    files: Link[]

    links: Link[]
}