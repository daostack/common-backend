import { string, array, object, InferType } from 'yup';
import { link } from '../link';


export const basicArgsProposal = object({
    commonId: string().uuid().required(),

    proposerId: string().required(),

    title: string().default('').required(),

    description: string().default('').required(),

    images: array().of(link).default([]),

    links: array().of(link).default([]),

    files: array().of(link).default([]),

    circleVisibility: array().of(string().required()).default([]),

});

export type BasicArgsProposal = InferType<typeof basicArgsProposal>