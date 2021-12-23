import { BankAccountDetailsDb } from '../../db/bankAccountDetails';
import { IBankAccountDetailsUpdate } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetailsUpdate';


export const updateBankAccountDetails = async (details: IBankAccountDetailsUpdate, userId: string): Promise<IBankAccountDetailsUpdate> => 
    await BankAccountDetailsDb.update(details, userId)
