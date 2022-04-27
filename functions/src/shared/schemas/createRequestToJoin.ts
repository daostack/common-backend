import * as yup from 'yup';

export const createRequestToJoinValidationSchema = yup.object({
    commonId: yup.string().uuid().required(),

    proposerId: yup.string().required(),
});
