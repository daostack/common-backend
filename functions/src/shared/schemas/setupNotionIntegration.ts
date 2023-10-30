import * as yup from "yup";

export const setupNotionIntegrationScheme = yup.object({
  commonId: yup.string().required(),
  databaseId: yup.string().required(),
  integrationSecret: yup.string().required(),
});

export type SetupNotionIntegrationPayload = yup.InferType<
  typeof setupNotionIntegrationScheme
>;
