import { responseExecutor } from '../../../util';
import { NotFoundError } from '../../../util/errors';
import { validate } from '../../../util/validate';
import { bankAccountDetailsUpdateValidationSchema } from '../../../shared/schemas/bankAccountDetailsUpdateValidationSchema';
import { BankAccountDetailsDb } from '../../db/bankAccountDetails';
import { bankAccountDetailsServices } from '../../services/bankAccountDetails/index';


export const updateBankAccountDetails = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            const data = await BankAccountDetailsDb.get(userId);

            if (!data) throw new NotFoundError(userId);

            await validate(req.body, bankAccountDetailsUpdateValidationSchema);

            logger.info('Updating bank account details', { userId }, { ...req.body });

            return await bankAccountDetailsServices.updateBankAccountDetails(req.body, userId);
        },
        {
            req,
            res,
            next,
            successMessage: `Updated bank account details`
        }
    );
