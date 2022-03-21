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
                proposerId: req.user.uid,
                ...req.body,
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
