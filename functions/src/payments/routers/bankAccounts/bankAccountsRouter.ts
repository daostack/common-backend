
import { commonRouter } from '../../../util';
import { createBankAccount } from '../../controllers/bankAccounts/createBankAccounts';

export const bankAccountsRouter = commonRouter();

//bankAccountsRouter.post('/update-bank-account-details', updatePaymentStatus);

bankAccountsRouter.post('/create-bank-account', createBankAccount);