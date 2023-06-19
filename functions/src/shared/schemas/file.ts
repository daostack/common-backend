import { string, object, InferType, number } from "yup";

const url = string().url();

export const file = object({
  title: string().default("").max(64),

  value: url.required(),

  size: number(),
}).noUnknown();

export type File = InferType<typeof file>;
