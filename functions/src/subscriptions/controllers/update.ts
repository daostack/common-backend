import { CommonError, UnauthorizedError } from "../../util/errors";
import { responseExecutor } from "../../util";
import { updateSubscriptionBusiness } from "../business";
import { subscriptionDb } from "../db";
import { updateSubscriptionValidationSchema } from "../../shared/schemas";
import { NextFunction, Request, Response } from "express";

export const update = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();

      const validatedData = await updateSubscriptionValidationSchema.validate(
        req.body
      );

      const subscription = await subscriptionDb.get(
        validatedData.subscriptionId,
        true
      );

      if (subscription.userId !== req.user.uid) {
        throw new CommonError(`Cannot update subscription that is not yours`);
      }

      await updateSubscriptionBusiness({
        ...subscription,
        price: {
          amount: validatedData.price.amount,
          currency: validatedData.price.currency,
        },
      });
    },
    {
      req,
      res,
      next,
      successMessage: `Subscription successfully updated`,
    }
  );
};
