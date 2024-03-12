import { object, string, array } from "yup";
import { link } from "./link";

export const commonUpdateDataValidationScheme = object({
  commonId: string().required(),

  userId: string().required(),

  changes: object({
    name: string().optional(),
    byline: string().optional(),
    description: string().optional(),
    image: string().url().optional(),
    links: array(link).optional(),
    listVisibility: string()
      .oneOf(["public", "members"])
      .optional()
      .default(undefined),
  }).required(),
}).noUnknown();
