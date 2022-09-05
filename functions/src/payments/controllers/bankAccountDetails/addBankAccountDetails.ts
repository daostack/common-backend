import { responseExecutor } from '../../../util';
import { AlreadyExistsError } from '../../../util/errors';
import { bankAccountDetailsValidationSchema } from '../../../shared/schemas/bankAccounts';
import { bankAccountDetailsService } from '../../services/bankAccountDetails'
import { BankAccountDetailsDb } from '../../db/bankAccountDetails';
import { NextFunction, Request, Response } from 'express';

export const addBankAccountDetails = async (req: Request, res: Response, next: NextFunction) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            const existingBankAccountDetails = await BankAccountDetailsDb.get(userId);

            if (existingBankAccountDetails) throw new AlreadyExistsError(userId);

            const validatedBankAccountDetails = await bankAccountDetailsValidationSchema.validate(req.body);

            logger.info(`Adding bank account details`, { userId }, validatedBankAccountDetails);

            return await bankAccountDetailsService.addBankAccountDetails({ ...validatedBankAccountDetails, userId });
        },
        {
            req,
            res,
            next,
            successMessage: `Added bank account details`
        }
    );
