import { object, InferType, string, array } from "yup";
import { createCircleActionArgs } from "./createCircle";
import { createCommonDataValidationScheme } from "../createCommon";
import { unstructuredRule } from "./governanceTemplate";

export const createProjectActionArgs = object({
  newCircleArgs: createCircleActionArgs
    .pick(["circleDefinition", "existingCircleChanges", "includeInProposals"])
    .required(),

  subcommonDefinition: createCommonDataValidationScheme
    .pick([
      "name",
      "byline",
      "image",
      "description",
      "links",
      "video",
      "gallery",
      "tags",
      "spaceType",
      "listVisibility",
    ])
    .concat(
      object({
        unstructuredRules: array().of(unstructuredRule).max(32).default([]),
        notion: object({
          token: string().required(),
          databaseId: string().required(),
        })
          .optional()
          .default(undefined),
      })
    )
    .noUnknown(true),

  commonId: string().uuid().required(),

  userId: string().required(),
}).noUnknown();

export type CreateProjectActionArgs = InferType<typeof createProjectActionArgs>;
