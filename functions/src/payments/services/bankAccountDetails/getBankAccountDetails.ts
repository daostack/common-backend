import {BankAccountDetailsDb} from 'functions/src/payments/db/bankAccountDetails';
import {IBankAccountDetails} from 'functions/src/shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';


export const getBankAccountDetails = async (userId: string): Promise<IBankAccountDetails> =>
    await BankAccountDetailsDb.get(userId);
