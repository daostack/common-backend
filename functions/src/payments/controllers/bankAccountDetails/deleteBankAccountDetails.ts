import { responseExecutor } from '../../../util';
import { NotFoundError } from '../../../util/errors';
import { bankAccountDetailsService } from '../../services/bankAccountDetails';
import { BankAccountDetailsDb } from '../../db/bankAccountDetails';
import { NextFunction, Request, Response } from 'express';


export const deleteBankAccountDetails = async (req: Request, res: Response, next: NextFunction) =>
    await responseExecutor(
        async () => {
            const { user: { uid: userId } } = req;

            const data = await BankAccountDetailsDb.get(userId);

            if (!data) throw new NotFoundError(userId);

            logger.notice(`Deleting bank account details`, { userId }, { data });

            await bankAccountDetailsService.deleteBankAccountDetails(userId);

            return data;
        },
        {
            req,
            res,
            next,
            successMessage: `Deleted bank account details`
        }
    );