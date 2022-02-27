import * as yup from 'yup';

// The validation schema for creating a payoutLog object
export const createPayoutLogDataValidationScheme = yup.object({
    proposalId: yup.string().required(),
    desc: yup.string().required(),
});
