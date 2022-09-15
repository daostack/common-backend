import { getSubscription } from './get';
import { updateSubscription } from './update';
import { addSubscription } from './add';
import { subscriptionExists } from './exists';
import { deleteSubscription } from './delete';
import { getSubscriptions } from './getMany';


export const subscriptionDb = {
  add: addSubscription,
  get: getSubscription,
  getMany: getSubscriptions,
  update: updateSubscription,
  exists: subscriptionExists,
  delete: deleteSubscription,
};
