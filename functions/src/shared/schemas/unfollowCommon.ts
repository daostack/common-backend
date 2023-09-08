import * as yup from "yup";

export const unfollowCommonValidationScheme = yup.object({
  commonId: yup.string().required(),
  userId: yup.string().required(),
});
