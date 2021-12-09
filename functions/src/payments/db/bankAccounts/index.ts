import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { createBankAccount } from './createBankAccount';


export const BankAccountCollection = db.collection(COLLECTIONS.BankAccounts);

export const bankAccountDb = {
	createBankAccount
}