import { Request, Response, NextFunction } from "express";
import { markFeedObjectUnseenForUser as markFeedObjectUnseenForUserSchema } from "../../shared/schemas";
import {
  DbOperationType,
  UnauthorizedError,
  responseExecutor,
  runManagerTransaction,
} from "../../util";
import { commonsServices } from "../services";

export const markFeedObjectUnseenForUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const payload = {
        ...req.body,
        userId: req.user.uid,
      };

      const validatedPayload = await markFeedObjectUnseenForUserSchema.validate(
        payload
      );

      await runManagerTransaction(async (manager) => {
        const dbConfig = {
          manager,
          type: DbOperationType.TransactionManager,
        } as const;
        await commonsServices.markFeedObjectUnseenForUser(
          validatedPayload,
          dbConfig
        );
      });
    },
    {
      req,
      res,
      next,
      successMessage: "Unseen marked",
    }
  );
};
