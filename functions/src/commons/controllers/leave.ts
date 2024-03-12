import { UnauthorizedError, responseExecutor } from "../../util";
import { leaveCommonDataValidationScheme } from "../../shared/schemas";
import { commonsServices } from "../services";
import { NextFunction, Request, Response } from "express";
import { commonsDb } from "../db/common";

export const leave = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const validated = await leaveCommonDataValidationScheme.validate({
        ...req.body,
        userId: req.user.uid,
      });

      const { commonId } = validated;

      await commonsDb.get(commonId, true);

      return await commonsServices.leave(validated);
    },
    {
      req,
      res,
      next,
      successMessage: "You successfully left the common",
    }
  );
};
