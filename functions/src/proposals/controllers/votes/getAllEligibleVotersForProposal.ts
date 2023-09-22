import { UnauthorizedError, responseExecutor } from "../../../util";
import { NextFunction, Request, Response } from "express";
import { proposalsDb } from "../../db/proposals";
import { string } from "yup";
import { getAllEligableVotersForProposal as getAllEligableVotersForProposalService } from "../../services/votes/getAllEligableVotersAndVotes";
import { isCommonMember } from "../../../commons/business";

export const getAllEligibleVotersForProposal = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();

      const proposalId = await string()
        .uuid()
        .defined()
        .validate(req.params?.proposalId);

      const proposal = await proposalsDb.get(proposalId, true);

      await isCommonMember(proposal.data.args.commonId, req.user.uid, true);

      return await getAllEligableVotersForProposalService(proposal);
    },
    {
      req,
      res,
      next,
      successMessage: `Success`,
    }
  );
};
