import { responseExecutor } from "../../../util";
import {
  NotFoundError,
  CommonError,
  UnauthorizedError,
} from "../../../util/errors";
import { bankAccountDetailsValidationSchema } from "../../../shared/schemas";
import { BankAccountDetailsDb } from "../../db/bankAccountDetails";
import { bankAccountDetailsService } from "../../services/bankAccountDetails/index";
import { sellerDb } from "../../db/sellers";
import { SELLER_STATUSES } from "../../../shared/enums";
import { NextFunction, Request, Response } from "express";

export const updateBankAccountDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const userId = req.user.uid;

      const data = await BankAccountDetailsDb.get(userId);

      if (!data) throw new NotFoundError(userId);

      const validated = await bankAccountDetailsValidationSchema.validate(
        req.body
      );

      const seller = await sellerDb.get({ userId }, false);

      if (seller?.status == SELLER_STATUSES.APPROVED) {
        throw new CommonError(
          "Cannot update bank account details for an approved seller",
          validated
        );
      }

      return await bankAccountDetailsService.updateBankAccountDetails(
        validated,
        userId
      );
    },
    {
      req,
      res,
      next,
      successMessage: `Updated bank account details`,
    }
  );
