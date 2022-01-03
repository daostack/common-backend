import { responseExecutor } from '../../../util';
import { ArgumentError, AlreadyExistsError, NotFoundError } from '../../../util/errors';
import { validate } from '../../../util/validate';
import { bankAccountDetailsValidationSchema } from '../../../shared/schemas/bankAccountsValidationSchema';
import { bankAccountDetailsServices } from '../../services/bankAccountDetails'
import { BankAccountDetailsDb } from '../../db/bankAccountDetails';
import { BillingDetailsDb } from '../../db/billingDetails';

export const addBankAccountDetails = async (req, res, next) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            const existingBankAccountDetails = await BankAccountDetailsDb.get(userId);

            if (existingBankAccountDetails) throw new AlreadyExistsError(userId);

            const billingDetails = await BillingDetailsDb.get(userId);

            if (!billingDetails) throw new NotFoundError(`Could not find billing details for ${userId}`)

            const { name, city, country, line1, line2, district, postalCode, socialId } = billingDetails;

            const bankAccountDetails = {
                ...req.body,
                accountHolderFullName: name
            };

            try {
                await validate(bankAccountDetails, bankAccountDetailsValidationSchema);
            } catch (e) {
                throw new ArgumentError('Add bank account details')
            }

            logger.info(`Adding bank account details`, { userId }, bankAccountDetails);

            return await bankAccountDetailsServices.addBankAccountDetails({
                ...bankAccountDetails, userId,
                billingDetails: {
                    city, country, line1, line2, district, postalCode, socialId
                }
            });
        },
        {
            req,
            res,
            next,
            successMessage: `Added bank account details`
        }
    );
