import { responseExecutor } from '../../../util';
import { proposalsServices } from '../../services';
import { basicArgsProposal } from '../../../shared/schemas/governance/basicArgsProposal';

export const create = async (req, res, next) => {
    await responseExecutor(
        async () => {
            const validatedPayload = await basicArgsProposal.validate({ ...req.body, proposerId: req.user.uid })

            return proposalsServices.create.join(validatedPayload);
        },
        {
            req,
            res,
            next,
            successMessage: 'Member admittance proposal successfully created!',
        }
    );
};
