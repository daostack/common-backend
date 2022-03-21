import {
    responseExecutor,
    validate,
} from '../../../util';
import { createRequestToJoinValidationSchema } from '../../../shared/schemas/createRequestToJoin';
import { proposalsServices } from '../../services';

export const createJoinProposal = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const payload = {
                proposerId: req.user.uid,
                ipAddress: req.ipAddress,
                ...req.body,
            };

            await validate(payload, createRequestToJoinValidationSchema);
        
            return await proposalsServices.create.join(payload);   
        },
        {
            req,
            res,
            next,
            successMessage: 'Join request successfully created!',
        }
    );
};
