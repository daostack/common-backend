import { string, array, object, InferType } from "yup";
import { link } from "../link";
import { file } from "../file";

export const basicArgsProposal = object({
  id: string().uuid().optional().default(undefined),
  discussionId: string().uuid().optional().default(undefined),

  commonId: string().uuid().required(),

  proposerId: string().required(),

  title: string().default("").required(),

  description: string().default("").required(),

  images: array().of(link).default([]),

  links: array().of(link).default([]),

  files: array().of(file).default([]),

  circleVisibility: array().of(string().required()).default([]),
});

export type BasicArgsProposal = InferType<typeof basicArgsProposal>;
