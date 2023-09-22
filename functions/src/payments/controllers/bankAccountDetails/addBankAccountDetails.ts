import { responseExecutor } from "../../../util";
import { AlreadyExistsError, UnauthorizedError } from "../../../util/errors";
import { bankAccountDetailsValidationSchema } from "../../../shared/schemas";
import { bankAccountDetailsService } from "../../services/bankAccountDetails";
import { BankAccountDetailsDb } from "../../db/bankAccountDetails";
import { NextFunction, Request, Response } from "express";

export const addBankAccountDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const userId = req.user.uid;

      const existingBankAccountDetails = await BankAccountDetailsDb.get(userId);

      if (existingBankAccountDetails) throw new AlreadyExistsError(userId);

      const validatedBankAccountDetails =
        await bankAccountDetailsValidationSchema.validate(req.body);

      logger.info(
        `Adding bank account details`,
        { userId },
        validatedBankAccountDetails
      );

      return await bankAccountDetailsService.addBankAccountDetails({
        ...validatedBankAccountDetails,
        userId,
      });
    },
    {
      req,
      res,
      next,
      successMessage: `Added bank account details`,
    }
  );
