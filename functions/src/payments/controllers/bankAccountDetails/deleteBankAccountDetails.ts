import { responseExecutor } from '../../../util';
import { NotFoundError } from '../../../util/errors';
import { bankAccountDetailsServices } from '../../services/bankAccountDetails';
import { BankAccountDetailsDb } from '../../db/bankAccountDetails';


export const deleteBankAccountDetails = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            const data = await BankAccountDetailsDb.get(userId);

            if (!data) throw new NotFoundError(userId);

            logger.notice(`Deleting bank account details`, { userId }, { data });

            await bankAccountDetailsServices.deleteBankAccountDetails(userId);

            return data;
        },
        {
            req,
            res,
            next,
            successMessage: `Deleted bank account details`
        }
    );