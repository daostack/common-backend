import { UnauthorizedError, responseExecutor } from "../../util";
import { deactivateCommonDataValidationScheme } from "../../shared/schemas";
import { commonsServices } from "../services";
import { NextFunction, Request, Response } from "express";

export const deactivate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const validated = await deactivateCommonDataValidationScheme.validate({
        ...req.body,
        userId: req.user.uid,
      });

      return await commonsServices.deactivate(validated);
    },
    {
      req,
      res,
      next,
      successMessage: "Common deactivated successfully",
    }
  );
};
