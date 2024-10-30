import { Request, Response, NextFunction } from "express";
import { markCommonUnseenForUserSchema } from "../../shared/schemas";
import {
  DbOperationType,
  UnauthorizedError,
  responseExecutor,
  runManagerTransaction,
} from "../../util";
import { commonsServices } from "../services";

export const markCommonUnseenForUser = async (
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

      const validatedPayload = await markCommonUnseenForUserSchema.validate(
        payload
      );

      const unseen = await runManagerTransaction(async (manager) => {
        const dbConfig = {
          manager,
          type: DbOperationType.TransactionManager,
        } as const;
        return commonsServices.markCommonUnseenForUser(
          validatedPayload,
          dbConfig
        );
      });

      return unseen;
    },
    {
      req,
      res,
      next,
      successMessage: "Unseen marked",
    }
  );
};
