
import { commonRouter } from '../../util';
import { createBillingDetails } from '../controllers/createBillingDetails';

export const billingDetailsRouter = commonRouter();

billingDetailsRouter.post('/create-billing-details', createBillingDetails);