import { v4 } from 'uuid';
import { baseUrl } from '../../settings';
import { responseExecutor } from '../../util';
import { validate } from '../../util/validate';
import { billingDetailsService } from '../services';
import { createBillingDetailsValidationSchema } from '../../shared/interfaces/billingDetails/CreateBillingDetails';

export const createBillingDetails = async (req, res, next) => {
  const body = {
    ...req.body,
    userId: req.user.uid
  }
  try {
    await validate(body, createBillingDetailsValidationSchema);
  } catch (e) {
    res.status(403).send('Missing arguments');
  }

  await responseExecutor(
    async () => await billingDetailsService.createBillingDetails(body),
    {
      req,
      res,
      next,
      successMessage: 'OK!'
    }
  );
}