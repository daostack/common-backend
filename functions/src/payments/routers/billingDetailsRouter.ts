
import { commonRouter } from '../../util';
import { addBillingDetails } from '../controllers/billingDetails/addBillingDetails';
import { getBillingDetails } from '../controllers/billingDetails/getBillingDetails';
import { deleteBillingDetails } from '../controllers/billingDetails/deleteBillingDetails';
import { updateBillingDetails } from '../controllers/billingDetails/updateBillingDetails';

export const billingDetailsRouter = commonRouter();

billingDetailsRouter.post('/add', addBillingDetails);

billingDetailsRouter.get('/get', getBillingDetails);

billingDetailsRouter.delete('/delete', deleteBillingDetails);

billingDetailsRouter.patch('/update', updateBillingDetails);
