import { CommonError } from '../../util/errors';
import { responseExecutor } from '../../util/responseExecutor';
import { cancelSubscription } from '../business';
import { CANCELLATION_REASON } from '../../shared/enums/CANCELLATION_REASON';
import { subscriptionDb } from '../db';

export const cancel = async (req, res, next) => {
  await responseExecutor(async () => {
    const { subscriptionId } = req.body;

    if (!subscriptionId) {
      throw new CommonError('The subscription id is required, but not provided!');
    }

    const subscription = await subscriptionDb.get(subscriptionId as string);
   
    if (subscription.userId !== req.user.uid) {
      throw new CommonError(`Cannot cancel subscription that is not yours`);
    }

    await cancelSubscription(subscription, CANCELLATION_REASON.CanceledByUser);
  }, {
    req,
    res,
    next,
    successMessage: `Subscription successfully canceled`,
  });
}


