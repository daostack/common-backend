import * as yup from "yup";

export const linkStreamValidationScheme = yup.object({
  feedObjectId: yup.string().required(),
  sourceCommonId: yup.string().required(),
  targetCommonId: yup.string().required(),
  userId: yup.string().required(),
});
