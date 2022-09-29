import { Request, Response, NextFunction } from "express"
import { finalizeExpiredVotingProposalsCb, moveDiscussionProposalsToVotingCb } from "../proposals/crons"

export const helper = async (_req: Request, res: Response, _next: NextFunction) => {

    await moveDiscussionProposalsToVotingCb()

    await finalizeExpiredVotingProposalsCb()

    res.status(200).send('done')
}