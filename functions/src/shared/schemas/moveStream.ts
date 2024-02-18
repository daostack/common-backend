import * as yup from "yup";

export const moveStreamValidationScheme = yup.object({
  feedObjectId: yup.string().required(),
  sourceCommonId: yup.string().required(),
  targetCommonId: yup.string().required(),
  userId: yup.string().optional().default(undefined),
});
