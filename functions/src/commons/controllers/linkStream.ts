import {
  DbOperationType,
  UnauthorizedError,
  responseExecutor,
  runManagerTransaction,
} from "../../util";
import { linkStreamValidationScheme } from "../../shared/schemas";
import { commonsServices } from "../services";
import { NextFunction, Request, Response } from "express";

export const linkStream = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const validated = await linkStreamValidationScheme.validate({
        ...req.body,
        userId: req.user.uid,
      });

      await runManagerTransaction(async (manager) => {
        const dbConfig = {
          manager,
          type: DbOperationType.TransactionManager,
        } as const;
        await commonsServices.linkStream(validated, dbConfig);
      });
    },
    {
      req,
      res,
      next,
      successMessage: "You successfully linked the stream",
    }
  );
};
