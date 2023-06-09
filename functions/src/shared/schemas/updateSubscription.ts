import { object, string } from 'yup';
import { price } from './price';

export const updateSubscriptionValidationSchema = object({

  subscriptionId: string().required(),

  price: price.required(),

});
