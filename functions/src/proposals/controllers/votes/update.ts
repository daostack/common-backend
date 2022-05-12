import { responseExecutor } from '../../../util';
import { updateVoteValidationScheme } from '../../../shared/schemas/updateVote';
import { updateVote } from '../../services/votes/update';
import { Request, Response, NextFunction } from 'express';
import { proposalsDb } from '../../db';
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

            const { data: { args: { commonId } } } = await proposalsDb.get(validatedPayload.proposalId);

            await validateVote(commonId, payload.voterId);

            return await updateVote(validatedPayload);
        },
        {
            req,
            res,
            next,
            successMessage: `Successfully updated the vote!`,
        }
    );
};
