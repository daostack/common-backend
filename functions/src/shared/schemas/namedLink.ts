import { string, InferType } from "yup";
import { link } from "./link";

export const namedLink = link
  .shape({
    name: string().default("").max(64),
  })
  .noUnknown();

export type NamedLink = InferType<typeof namedLink>;
