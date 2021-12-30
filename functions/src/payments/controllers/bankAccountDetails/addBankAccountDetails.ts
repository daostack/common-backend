import { responseExecutor } from '../../../util';
import { ArgumentError, AlreadyExistsError } from '../../../util/errors';
import { validate } from '../../../util/validate';
import { IBankAccountDetailsValidationSchema } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';
import { bankAccountDetailsServices } from '../../services/bankAccountDetails'
import { BankAccountDetailsDb } from '../../db/bankAccountDetails';


export const addBankAccountDetails = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            const data = await BankAccountDetailsDb.get(userId);

            if (data) throw new AlreadyExistsError(userId)

            try {
                await validate(req.body, IBankAccountDetailsValidationSchema);
            } catch (e) {
                throw new ArgumentError('Add bank account details')
            }

            logger.info(`Adding bank account details`, { userId }, { ...req.body });

            return await bankAccountDetailsServices.addBankAccountDetails(req.body, userId);
        },
        {
            req,
            res,
            next,
            successMessage: `Added bank account details`
        }
    );
