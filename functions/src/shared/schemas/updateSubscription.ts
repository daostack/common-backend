import * as yup from 'yup';

export const updateSubscriptionValidationSchema = yup.object({

  subscriptionId: yup.string().required(),

  amount: yup.number().required(),

});
