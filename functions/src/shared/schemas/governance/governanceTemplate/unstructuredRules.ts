import { object, string, array, InferType } from 'yup';


export const unstructuredRule = object({
    title: string().required(),
    definition: string().required()
}).noUnknown(true)

export const unstructuredRules = array().of(unstructuredRule).min(1).max(32).required();

export type UnstructuredRule = InferType<typeof unstructuredRule>

export type UnstructuredRules = InferType<typeof unstructuredRules>
