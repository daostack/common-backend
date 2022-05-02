import { responseExecutor } from '../../../util';
import { createVoteValidationScheme } from '../../../shared/schemas/createVote';
import { proposalsServices } from '../../services';
import { NextFunction, Request, Response } from 'express';
import { proposalsDb } from '../../db';
import { isCommonMember } from '../../../commons/business';

export const create = async (req: Request, res: Response, next: NextFunction) => {
    await responseExecutor(
        async () => {
            const payload = {
                voterId: req.user.uid,
                proposalId: req.body.proposalId,
                outcome: req.body.outcome,
            };

            const validatedPayload = await createVoteValidationScheme.validate(payload);

            const { data: { args: { commonId } } } = await proposalsDb.get(validatedPayload.proposalId);

            await isCommonMember(commonId, validatedPayload.voterId, true);

            return proposalsServices.votes.create(validatedPayload);
        },
        {
            req,
            res,
            next,
            successMessage: `Successfully ${req.body.outcome} proposal!`,
        }
    );
};
