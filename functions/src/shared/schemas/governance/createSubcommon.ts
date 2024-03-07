import { object, InferType, string, array } from "yup";
import { createCommonDataValidationScheme } from "../createCommon";
import { unstructuredRule } from "./governanceTemplate";

export const createSubcommonActionArgs = object({
  subcommonDefinition: createCommonDataValidationScheme
    .pick([
      "name",
      "byline",
      "image",
      "description",
      "listVisibility",
      "links",
      "video",
      "gallery",
      "tags",
      "spaceType",
      "memberAdmittanceOptions",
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

  permissionGovernanceId: string().required(),

  circles: array()
    .of(
      object({
        circleId: string().required(),
        inheritFrom: object({
          governanceId: string().required(),
          circleId: string().required(),
        })
          .optional()
          .default(undefined),
      })
    )
    .required(),

  commonId: string().uuid().required(),

  userId: string().required(),
}).noUnknown();

export type CreateSubcommonActionArgs = InferType<
  typeof createSubcommonActionArgs
>;
