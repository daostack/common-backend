import {
    responseExecutor,
    validate,
} from '../../../util';
import { discardVoteValidationScheme } from '../../../shared/schemas/discardVote';
import { proposalsServices } from '../../services';

export const deleteVote = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const payload = {
                voterId: req.user.uid,
                proposalId: req.body.proposalId,
            };

            await validate(payload, discardVoteValidationScheme);
        
            return await proposalsServices.votes.delete(payload);   
        },
        {
            req,
            res,
            next,
            successMessage: 'Successfully deleted the vote!',
        }
    );
};
