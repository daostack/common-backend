import { responseExecutor } from "../../../util";
import { NotFoundError, UnauthorizedError } from "../../../util/errors";
import { bankAccountDetailsService } from "../../services/bankAccountDetails/index";
import { NextFunction, Request, Response } from "express";

export const getBankAccountDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const userId = req.user.uid;
      const data = await bankAccountDetailsService.getBankAccountDetails(
        userId
      );

      if (!data) throw new NotFoundError(userId);

      logger.info("Getting bank account details", { userId });

      return data;
    },
    {
      req,
      res,
      next,
      successMessage: `Fetched bank account details`,
    }
  );
