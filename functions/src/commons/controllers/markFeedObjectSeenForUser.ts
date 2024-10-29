import { Request, Response, NextFunction } from "express";
import { markFeedObjectSeenForUser as markFeedObjectSeenForUserSchema } from "../../shared/schemas";
import {
  DbOperationType,
  UnauthorizedError,
  responseExecutor,
  runManagerTransaction,
} from "../../util";
import { commonsServices } from "../services";

export const markFeedObjectSeenForUser = async (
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

      const validatedPayload = await markFeedObjectSeenForUserSchema.validate(
        payload
      );

      const seen = await runManagerTransaction(async (manager) => {
        const dbConfig = {
          manager,
          type: DbOperationType.TransactionManager,
        } as const;
        return commonsServices.markFeedObjectSeenForUser(
          { ...validatedPayload, updateInbox: true },
          dbConfig
        );
      });

      return seen;
    },
    {
      req,
      res,
      next,
      successMessage: "Seen marked",
    }
  );
};
