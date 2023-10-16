import { UnauthorizedError, responseExecutor } from "../../util";
import { immediateContributionValidationSchema } from "../../shared/schemas";
import { commonsServices } from "../services";
import { NextFunction, Request, Response } from "express";

export const immediateContribution = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const validated = await immediateContributionValidationSchema.validate({
        ...req.body,
        userId: req.user.uid,
      });

      return await commonsServices.immediateContribution(validated);
    },
    {
      req,
      res,
      next,
      successMessage: "Successful contribution",
    }
  );
};
