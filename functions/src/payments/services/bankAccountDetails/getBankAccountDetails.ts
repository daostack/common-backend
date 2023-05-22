import { BankAccountDetailsDb } from '../../db/bankAccountDetails';
import { IBankAccountDetails } from '../../../shared/interfaces';


export const getBankAccountDetails = async (userId: string): Promise<IBankAccountDetails> =>
    await BankAccountDetailsDb.get(userId);
