import { Request, Response, NextFunction } from "express"
import { runWithTransactionManager } from "../util/dbutils/TransactionManager"
import { finalizeExpiredVotingProposalsCb, moveDiscussionProposalsToVotingCb, withdrawFundsFromSellerToBankCb } from "../proposals/crons"

export const helper = async (_req: Request, res: Response, _next: NextFunction) => {
    await runWithTransactionManager(async (_dum, manager) => {
        await moveDiscussionProposalsToVotingCb(_dum, manager)
        await finalizeExpiredVotingProposalsCb(_dum, manager)
        await withdrawFundsFromSellerToBankCb(_dum, manager)
    }, undefined)

    res.status(200).send('done')
}