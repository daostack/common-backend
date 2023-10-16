import { responseExecutor } from "../../../util";
import { createVoteValidationScheme } from "../../../shared/schemas";
import { createVote } from "../../services/votes/create";
import { NextFunction, Request, Response } from "express";
import { validateVote } from "../../business/votes/validateVote";
import { CommonError, UnauthorizedError } from "../../../util/errors";
import { votesSubcollectionDb } from "../../db/votes";
import { proposalsDb } from "../../db/proposals";

export const create = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();

      const payload = {
        voterId: req.user.uid,
        proposalId: req.body.proposalId,
        outcome: req.body.outcome,
      };

      const { voterId, proposalId, outcome } =
        await createVoteValidationScheme.validate(payload);

      if (
        await votesSubcollectionDb.get({ proposalId, userId: voterId }, false)
      )
        throw new CommonError("Vote already exists", { voterId, proposalId });

      await validateVote(proposalId, voterId);

      const proposal = await proposalsDb.get(proposalId, true);

      return await createVote({
        voterId,
        proposalId,
        outcome,
        commonId: proposal.data.args.commonId,
      });
    },
    {
      req,
      res,
      next,
      successMessage: `Successfully ${req.body.outcome} proposal!`,
    }
  );
};
