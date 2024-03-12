import { CommonError, UnauthorizedError } from "../../util/errors";
import { responseExecutor } from "../../util/responseExecutor";
import { cancelSubscription } from "../business";
import { subscriptionDb } from "../db";
import { NextFunction, Request, Response } from "express";
import { string } from "yup";
import { SUBSCRIPTION_STATUS } from "../../shared/enums";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransactionBatch,
} from "../../util";

export const cancel = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();

      const subscriptionId = await string()
        .required()
        .validate(req.body.subscriptionId);

      const subscription = await subscriptionDb.get(subscriptionId, true);

      if (subscription.userId !== req.user.uid) {
        throw new CommonError(`Cannot cancel subscription that is not yours`);
      }

      await runManagerTransactionBatch(async (manager) => {
        const dbConfig: DbOperationConfig = {
          type: DbOperationType.TransactionManager,
          manager,
        };
        await cancelSubscription(
          subscription,
          SUBSCRIPTION_STATUS.CanceledByUser,
          dbConfig
        );
      });
    },
    {
      req,
      res,
      next,
      successMessage: `Subscription successfully canceled`,
    }
  );
};
