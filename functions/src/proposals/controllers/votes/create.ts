import { responseExecutor } from '../../../util';
import { createVoteValidationScheme } from '../../../shared/schemas/createVote';
import { createVote } from '../../services/votes/create';
import { NextFunction, Request, Response } from 'express';
import { proposalsDb } from '../../db';
import { validateVote } from '../../business/votes/validateVote';
import { CommonError } from '../../../util/errors';
import { votesSubcollection } from '../../db';

export const create = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const payload = {
                voterId: req.user.uid,
                proposalId: req.body.proposalId,
                outcome: req.body.outcome,
            };

            const { voterId, proposalId, outcome } = await createVoteValidationScheme.validate(payload);

            const { data: { args: { commonId } } } = await proposalsDb.get(proposalId);

            if (await votesSubcollection.get({ proposalId: proposalId, userId: voterId }))
                throw new CommonError("Vote already exists", { voterId, proposalId })

            await validateVote(commonId, voterId);


            return await createVote({ voterId, proposalId, outcome });
        },
        {
            req,
            res,
            next,
            successMessage: `Successfully ${req.body.outcome} proposal!`,
        }
    );
};
