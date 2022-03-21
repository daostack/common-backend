import {
    responseExecutor,
    validate,
} from '../../../util';
import { createVoteValidationScheme } from '../../../shared/schemas/createVote';
import { proposalsServices } from '../../services';

export const createVote = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const payload = {
                voterId: req.user.uid,
                proposalId: req.body.proposalId,
                outcome: req.body.outcome,
            };

            await validate(payload, createVoteValidationScheme);
        
            return await proposalsServices.votes.create(payload);   
        },
        {
            req,
            res,
            next,
            successMessage: `Successfully ${req.body.outcome} proposal!`,
        }
    );
};
