import { CommonError } from '../../util/errors';
import { responseExecutor } from '../../util';
import { updateSubscriptionBusiness } from '../business';
import { subscriptionDb } from '../db';
import { updateSubscriptionValidationSchema } from '../../shared/schemas/updateSubscription';

export const update = async (req, res, next) => {
  await responseExecutor(async () => {

    const validatedData = await updateSubscriptionValidationSchema.validate(req.body);

    const subscription = await subscriptionDb.get(validatedData.subscriptionId);

    if (subscription.userId !== req.user.uid) {
      throw new CommonError(`Cannot update subscription that is not yours`);
    }

    await updateSubscriptionBusiness({ ...subscription, amount: validatedData.amount });

  }, {
    req,
    res,
    next,
    successMessage: `Subscription successfully updated`,
  });
}


