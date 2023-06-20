import * as yup from "yup";

// The validation schema for creating a payoutLog object
export const createPayoutLogDataValidationScheme = yup.object({
  proposalId: yup.string().required(),
  description: yup.string().required(),
  data: yup.object(),
});

export type CreatePayoutLog = yup.InferType<
  typeof createPayoutLogDataValidationScheme
>;
