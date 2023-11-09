import {
  DbOperationType,
  UnauthorizedError,
  responseExecutor,
  runManagerTransaction,
} from "../../util";
import { removeNotionIntegrationScheme } from "../../shared/schemas";
import { commonsServices } from "../services";
import { NextFunction, Request, Response } from "express";

export const removeNotionIntegration = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const validated = await removeNotionIntegrationScheme.validate({
        ...req.body,
        userId: req.user.uid,
      });

      await runManagerTransaction(async (manager) => {
        const dbConfig = {
          manager,
          type: DbOperationType.TransactionManager,
        } as const;
        await commonsServices.removeNotionIntegration(validated, dbConfig);
      });
    },
    {
      req,
      res,
      next,
      successMessage: "You successfully removed Notion for this common",
    }
  );
};
