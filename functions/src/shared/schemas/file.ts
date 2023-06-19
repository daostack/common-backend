import { object, InferType, number } from "yup";
import { link } from "./link";

export const file = link.concat(
  object({
    size: number(),
  })
);

export type File = InferType<typeof file>;
