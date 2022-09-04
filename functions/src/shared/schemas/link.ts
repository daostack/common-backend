import { string, object, InferType } from 'yup';

export const link = object({
  title: string().default('')
    .max(64),

  value: string()
    .url()
    .required()

}).noUnknown().strict(true);


export type Link = InferType<typeof link>