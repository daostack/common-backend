import { responseExecutor } from '../../../util';
import { createRequestToJoinValidationSchema } from '../../../shared/schemas/createRequestToJoin';
import { proposalsServices } from '../../services';

export const create = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const validatedPayload = await createRequestToJoinValidationSchema.validate({ ...req.body, proposerId: req.user.uid })

            return await proposalsServices.create.join(validatedPayload);
        },
        {
            req,
            res,
            next,
            successMessage: 'Member admittance proposal successfully created!',
        }
    );
};
