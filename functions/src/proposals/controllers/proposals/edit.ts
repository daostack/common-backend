import { Request, Response, NextFunction } from "express";
import * as editProposalArgsService from "../../services/proposals/editArgs";
import { object, string } from "yup";
import { PROPOSALS, PROPOSAL_STATE } from "../../../shared/enums";
import { responseExecutor } from "../../../util";
import { CommonError, UnauthorizedError } from "../../../util/errors";
import { proposalsDb } from "../../db/proposals";

export const editProposalArgs = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const { proposalId, args } = await object({
        proposalId: string().uuid().required(),
        args: editProposalArgsService.editArgsPayload.required(),
      }).validate(req.body);
      const userId = req.user.uid;

      const proposal = await proposalsDb.get(proposalId, true);

      if (proposal.data.args.proposerId !== userId)
        throw new CommonError("Unauthorized", { proposalId, userId });

      if (proposal.type !== PROPOSALS.MEMBER_ADMITTANCE)
        throw new CommonError(
          "Proposal editing not supported for proposal type",
          { type: proposal.type }
        );

      if (
        proposal.state !== PROPOSAL_STATE.DISCUSSION &&
        proposal.state !== PROPOSAL_STATE.VOTING
      )
        throw new CommonError(
          "Cant edit proposal thats not in voting or discussion",
          { proposalId, userId }
        );

      return editProposalArgsService.editProposalArgs(proposal, args);
    },
    {
      req,
      res,
      next,
      successMessage: `Proposal edited`,
    }
  );
};
