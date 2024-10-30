import { string, array, object } from "yup";
import { DISCUSSION_PREDEFINED_TYPES } from "../enums";

import { link } from "./link";
import { file } from "./file";

export const createDiscussionDataValidationScheme = object({
  id: string().optional(),

  title: string().required(),

  message: string().required(),

  ownerId: string().required(),

  commonId: string().required(),

  files: array(file).default([]).optional(),

  images: array(link).default([]).optional(),

  circleVisibility: array(string().uuid().required())
    .default([])
    .test("unique", "circle Ids must be unique", (array) => {
      return array.length === new Set(array).size;
    }),

  predefinedType: string()
    .oneOf(Object.values(DISCUSSION_PREDEFINED_TYPES))
    .optional(),
});
