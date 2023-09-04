import * as yup from "yup";

export const muteCommonValidationScheme = yup.object({
  commonId: yup.string().required(),
  userId: yup.string().required(),
});
