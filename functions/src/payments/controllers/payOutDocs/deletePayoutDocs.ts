import { responseExecutor } from "../../../util/responseExecutor";
import { ArgumentError } from "../../../util/errors";
import { payOutDocsService } from "../../services/payOutDocs";
import { NextFunction, Request, Response } from "express";

export const deletePayoutDocs = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const { proposalId } = req.body;

      if (!proposalId) {
        logger.error("Missing proposalId query parameter.", { proposalId });
        throw new ArgumentError("proposalId", proposalId);
      }

      return await payOutDocsService.deletePayoutDocs(proposalId);
    },
    {
      req,
      res,
      next,
      successMessage: "Payout docs successfully deleted!",
    }
  );
};
