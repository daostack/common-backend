import { IBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';
import { BankAccountDetailsDb } from '../../db/bankAccountDetails';


export const addBankAccountDetails = async (details: IBankAccountDetails): Promise<IBankAccountDetails> => 
    await BankAccountDetailsDb.add(details);
