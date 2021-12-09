import { v4 } from 'uuid';
import { baseUrl } from '../../../settings';
import { responseExecutor } from '../../../util';
import { validate } from '../../../util/validate';
import { bankAccountService } from '../../services/bankAccounts';
import { createBankAccountValidationSchema } from '../../../shared/interfaces/bankAccounts/CreateBankAccounts';


export const createBankAccount = async (req, res, next) => {
  try {
    await validate(req.body, createBankAccountValidationSchema);
  } catch (e) {
    res.status(403).send('Missing arguments');
  }

  //validate that userid from req.user.id == req.body.userId
  await responseExecutor(
    async () => await bankAccountService.createBankAccount(req.body),
    {
      req,
      res,
      next,
      successMessage: 'OK!'
    }
  );
}