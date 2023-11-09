import { string, object, array, InferType } from "yup";
import { unstructuredRule } from "./governance/governanceTemplate/unstructuredRules";
import { createCommonDataValidationScheme } from "./createCommon";

export const createSubCommon = createCommonDataValidationScheme
  .pick([
    "userId",
    "name",
    "image",
    "byline",
    "description",
    "links",
    "video",
    "gallery",
    "tags",
    "spaceType",
  ])
  .concat(
    object({
      commonId: string().uuid().required(),

      circleId: string().uuid().required(),

      unstructuredRules: array().of(unstructuredRule).max(32).default([]),

      notion: object({
        token: string().required(),
        databaseId: string().required(),
      }).notRequired(),
    })
  )
  .noUnknown(true);

export type CreateSubCommonPayload = InferType<typeof createSubCommon>;
