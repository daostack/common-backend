import { object, InferType, number, string } from "yup";
import { link } from "./link";

export const file = link.concat(
  object({
    size: number(),
    name: string().default("").max(64),
  })
);

export type File = InferType<typeof file>;
