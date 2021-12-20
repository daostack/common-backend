import { BankAccountDetailsDb } from 'functions/src/payments/db/bankAccountDetails';
import { IBankAccountDetailsUpdate } from 'functions/src/shared/interfaces/payments/bankAccountDetails/IBankAccountDetailsUpdate';


export const updateBankAccountDetails = async (details: IBankAccountDetailsUpdate, userId: string): Promise<IBankAccountDetailsUpdate> => 
    await BankAccountDetailsDb.update(details, userId)
