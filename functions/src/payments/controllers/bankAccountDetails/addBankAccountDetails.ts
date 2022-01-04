import { responseExecutor } from '../../../util';
import { ArgumentError, AlreadyExistsError } from '../../../util/errors';
import { validate } from '../../../util/validate';
import { bankAccountDetailsValidationSchema } from '../../../shared/schemas/bankAccountsValidationSchema';
import { bankAccountDetailsService } from '../../services/bankAccountDetails'
import { BankAccountDetailsDb } from '../../db/bankAccountDetails';

export const addBankAccountDetails = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            const existingBankAccountDetails = await BankAccountDetailsDb.get(userId);

            if (existingBankAccountDetails) throw new AlreadyExistsError(userId);

            try {
                await validate(req.body, bankAccountDetailsValidationSchema);
            } catch (e) {
                throw new ArgumentError('Add bank account details')
            }

            logger.info(`Adding bank account details`, { userId }, req.body);

            return await bankAccountDetailsService.addBankAccountDetails({
                ...req.body, userId,
            });
        },
        {
            req,
            res,
            next,
            successMessage: `Added bank account details`
        }
    );
