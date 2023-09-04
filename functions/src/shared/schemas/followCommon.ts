import * as yup from "yup";

export const followCommonValidationScheme = yup.object({
  commonId: yup.string().required(),
  userId: yup.string().required(),
});
