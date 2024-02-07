import * as yup from "yup";

export const unlinkStreamValidationScheme = yup.object({
  feedObjectId: yup.string().required(),
  commonId: yup.string().required(),
  userId: yup.string().required(),
});
