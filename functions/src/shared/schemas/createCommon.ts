import { string, array, boolean, object, number } from "yup";

import { link } from "./link";
import { unstructuredRule } from "./governance/governanceTemplate/unstructuredRules";
import { price } from "./price";

export const createCommonDataValidationScheme = object({
  userId: string().required(),

  name: string().required(),

  image: string().url().optional(),

  byline: string().default(""),

  spaceType: string().oneOf(["regular", "database"]).default("regular"),

  description: string().default(""),

  links: array(link).default([]),

  video: link.default(null).notRequired(),

  gallery: array(link).default([]),

  tags: array(string().required()).default([]),

  searchable: boolean().default(false),

  useTemplate: boolean().required(),

  listVisibility: string().oneOf(["public", "members"]).default("members"),

  unstructuredRules: array().of(unstructuredRule).max(32).default([]),

  memberAdmittanceOptions: object({
    minFeeOneTime: price
      .shape({ amount: number().min(500).required() })
      .nullable()
      .default(null),

    minFeeMonthly: price
      .shape({ amount: number().min(500).required() })
      .nullable()
      .default(null),

    paymentMustGoThrough: boolean(),

    autoApprove: boolean().default(false),
  }),
}).noUnknown(true);
