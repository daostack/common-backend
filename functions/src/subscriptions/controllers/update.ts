import { CommonError } from '../../util/errors';
import { responseExecutor, validate } from '../../util';
import { updateSubscriptionBusiness } from '../business';
import { subscriptionDb } from '../db';
import { updateSubscriptionValidationSchema } from '../../shared/schemas/updateSubscription';

export const update = async (req, res, next) => {
  await responseExecutor(async () => {

    await validate(req.body, updateSubscriptionValidationSchema);

    let subscription = await subscriptionDb.get( req.body.subscriptionId as string );

    if (subscription.userId !== req.user.uid) {
      throw new CommonError(`Cannot update subscription that is not yours`);
    }

    subscription.amount = req.body.amount

    await updateSubscriptionBusiness(subscription);

  }, {
    req,
    res,
    next,
    successMessage: `Subscription successfully updated`,
  });
}


