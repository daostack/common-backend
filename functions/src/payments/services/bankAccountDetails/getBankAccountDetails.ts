import { BankAccountDetailsDb } from '../../db/bankAccountDetails';
import { IBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';


export const getBankAccountDetails = async (userId: string): Promise<IBankAccountDetails> =>
    await BankAccountDetailsDb.get(userId);
