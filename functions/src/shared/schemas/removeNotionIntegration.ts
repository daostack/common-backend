import * as yup from "yup";

export const removeNotionIntegrationScheme = yup.object({
  commonId: yup.string().required(),
});

export type RemoveNotionIntegrationPayload = yup.InferType<
  typeof removeNotionIntegrationScheme
>;
