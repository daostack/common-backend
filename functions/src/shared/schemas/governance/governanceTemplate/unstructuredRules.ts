import { object, string, array, InferType } from 'yup';


export const unstructuredRule = object({
    title: string().required(),
    definition: string().required()
}).noUnknown(true)

export const unstructuredRules = array().of(unstructuredRule).max(32).default([]);

export type UnstructuredRuleCreate = InferType<typeof unstructuredRule>

export type UnstructuredRulesCreate = InferType<typeof unstructuredRules>
