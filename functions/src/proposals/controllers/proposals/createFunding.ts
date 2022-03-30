import {
    responseExecutor,
    validate,
} from '../../../util';
import { createFundingProposalValidationSchema } from '../../../shared/schemas/createFundingProposal';
import { proposalsServices } from '../../services';

export const createFundingProposal = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const payload = {
                ...req.body,
                proposerId: req.user.uid,
            };

            await validate(payload, createFundingProposalValidationSchema);
        
            return await proposalsServices.create.funding(payload);   
        },
        {
            req,
            res,
            next,
            successMessage: 'Funding request successfully created!',
        }
    );
};
