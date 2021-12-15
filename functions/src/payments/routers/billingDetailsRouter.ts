
import { commonRouter } from '../../util';
import { addBillingDetails } from '../controllers/billingDetails/addBillingDetails';
import { getBillingDetails } from '../controllers/billingDetails/getBillingDetails';
import { deleteBillingDetails } from '../controllers/billingDetails/deleteBillingDetails';
import { updateBillingDetails } from '../controllers/billingDetails/updateBillingDetails';

export const billingDetailsRouter = commonRouter();

billingDetailsRouter.post('/add', addBillingDetails);

billingDetailsRouter.post('/get', getBillingDetails);

billingDetailsRouter.post('/delete', deleteBillingDetails);

billingDetailsRouter.post('/update', updateBillingDetails);
