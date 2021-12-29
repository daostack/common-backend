import { IBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';
import { BankAccountDetailsDb } from '../../db/bankAccountDetails';


export const addBankAccountDetails = async (details: IBankAccountDetails, userId: string): Promise<IBankAccountDetails> => 
    await BankAccountDetailsDb.add(details, userId);
