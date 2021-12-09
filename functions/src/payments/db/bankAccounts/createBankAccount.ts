import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;
import { BankAccountCollection } from './index';
import { v4 } from 'uuid';

export const createBankAccount = async (bankAccount) : Promise<void> => {
	const bankAccountDoc = {
		id: v4(),
		
		createdAt: Timestamp.now(),

		updatedAt: Timestamp.now(),

		...bankAccount
	}

	if (process.env.NODE_ENV === 'test') {
    bankAccountDoc['testCreated'] = true;
  }

  await BankAccountCollection
  	.doc(bankAccountDoc.id)
  	.set(bankAccountDoc);

  	return bankAccountDoc;

}