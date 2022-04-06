import { responseExecutor, validate } from '../../../util';
import { updateVoteValidationScheme } from '../../../shared/schemas/updateVote';
import { proposalsServices } from '../../services';

export const updateVote = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const payload = {
                id: req.body.id,
                outcome: req.body.outcome,
            };

            await validate(payload, updateVoteValidationScheme);
        
            return await proposalsServices.votes.update(payload, req.user.uid);
        },
        {
            req,
            res,
            next,
            successMessage: `Successfully updated the vote!`,
        }
    );
};
