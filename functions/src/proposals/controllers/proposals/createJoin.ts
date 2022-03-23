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
                ...req.body,
                proposerId: req.user.uid,
                ipAddress: req.ipAddress,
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
