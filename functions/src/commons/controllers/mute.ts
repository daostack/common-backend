import {
  DbOperationType,
  UnauthorizedError,
  responseExecutor,
  runManagerTransaction,
} from "../../util";
import { muteCommonValidationScheme } from "../../shared/schemas";
import { commonsServices } from "../services";
import { NextFunction, Request, Response } from "express";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const mute = async (req: Request, res: Response, next: NextFunction) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const validated = await muteCommonValidationScheme.validate({
        ...req.body,
        userId: req.user.uid,
      });

      const commonMember = await CommonMembersSubcollectionDb.get(
        validated,
        true
      );

      await runManagerTransaction(async (manager) => {
        const dbConfig = {
          manager,
          type: DbOperationType.TransactionManager,
        } as const;

        await commonsServices.mute(
          {
            commonMember,
            commonId: validated.commonId,
          },
          dbConfig
        );
      });
    },
    {
      req,
      res,
      next,
      successMessage: "You successfully muted the common",
    }
  );
};
