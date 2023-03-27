import { Request, Response, NextFunction } from 'express';

import { responseExecutor } from '../../../util';
import { updateVoteValidationScheme } from '../../../shared/schemas/updateVote';
import { runWithTransactionManager } from '../../../util/dbutils/TransactionManager';

import { updateVote } from '../../services/votes/update';
import { validateVote } from '../../business/votes/validateVote';

export const update = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const payload = {
                voterId: req.user.uid,
                proposalId: req.body.proposalId,
                outcome: req.body.outcome,
            };

            const validatedPayload = await updateVoteValidationScheme.validate(payload)
            await validateVote(validatedPayload.proposalId, payload.voterId);

            return await runWithTransactionManager(updateVote, validatedPayload, req.user.uid);
        },
        {
            req,
            res,
            next,
            successMessage: `Successfully updated the vote!`,
        }
    );
};
