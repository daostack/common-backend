import { string, object, InferType } from 'yup';

export const url = string().url()

export const link = object({
  title: string().default('')
    .max(64),

  value: url.required()

}).noUnknown();

export type Url = InferType<typeof url>

export type Link = InferType<typeof link>