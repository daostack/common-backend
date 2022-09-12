import { responseExecutor } from '../../util/responseExecutor';
import { usersService } from '../services';
import { userDb } from '../db';
import { NextFunction, Request, Response } from 'express';
import { genericWhere } from '../../util/db/genericWhere';
import { ProposalsCollection } from '../../proposals/db/proposals/ProposalsCollection';
import { PROPOSALS, PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { CommonError } from '../../util/errors';

export const markAsDeleted = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const user = await userDb.get(req.user.uid, true)

            const activeProposals = [
                ...await genericWhere(ProposalsCollection,
                    {
                        data: { args: { proposerId: user.uid } },
                        state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING]
                    }),
                ...await genericWhere(ProposalsCollection,
                    {
                        type: PROPOSALS.ASSIGN_CIRCLE,
                        data: { args: { userId: user.uid } },
                        state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING]
                    }),
                ...await genericWhere(ProposalsCollection,
                    {
                        type: PROPOSALS.REMOVE_CIRCLE,
                        data: { args: { userId: user.uid } },
                        state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING]
                    }),
                ...await genericWhere(ProposalsCollection,
                    {
                        type: PROPOSALS.FUNDS_ALLOCATION,
                        data: { args: { otherMemberId: user.uid } },
                        state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING]
                    }),
            ]

            if (activeProposals.length) throw new CommonError("cannot delete user when there are still active proposals for it", {
                activeProposals, userId: user.uid
            })

            return await usersService.markAsDeleted(user);
        }, {
        req,
        res,
        next,
        successMessage: 'The user successfully saved!',
    });
};
