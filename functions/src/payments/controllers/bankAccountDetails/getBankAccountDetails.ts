import { responseExecutor } from '../../../util';
import { NotFoundError } from '../../../util/errors';
import { bankAccountDetailsService } from '../../services/bankAccountDetails/index';


export const getBankAccountDetails = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            const data = await bankAccountDetailsService.getBankAccountDetails(userId);

            if (!data) throw new NotFoundError(userId);

            logger.info('Getting bank account details', { userId });

            return data;
        },
        {
            req,
            res,
            next,
            successMessage: `Fetched bank account details`
        }
    );