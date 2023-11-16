import {
  DbOperationType,
  UnauthorizedError,
  responseExecutor,
  runManagerTransaction,
} from "../../util";
import { setupNotionIntegrationScheme } from "../../shared/schemas";
import { commonsServices } from "../services";
import { NextFunction, Request, Response } from "express";

export const setupNotionIntegration = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const validated = await setupNotionIntegrationScheme.validate({
        ...req.body,
        userId: req.user.uid,
      });

      await runManagerTransaction(async (manager) => {
        const dbConfig = {
          manager,
          type: DbOperationType.TransactionManager,
        } as const;
        await commonsServices.setupAndValidateNotionIntegration(
          validated,
          dbConfig
        );
      });
    },
    {
      req,
      res,
      next,
      successMessage: "You successfully setup Notion for this common",
    }
  );
};
