import { addPayoutDocsInfoValidationSchema } from "../../../shared/schemas";
import { responseExecutor } from "../../../util/responseExecutor";
import { payOutDocsService } from "../../services/payOutDocs";
import { NextFunction, Request, Response } from "express";

export const addPayoutDocs = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const validatedPayoutDocs =
        await addPayoutDocsInfoValidationSchema.validate(req.body);

      return await payOutDocsService.addPayoutDocs(validatedPayoutDocs);
    },
    {
      req,
      res,
      next,
      successMessage: "Payout docs successfully saved!",
    }
  );
};
