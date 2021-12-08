
import { commonRouter } from '../../../util';
import { createPaymentPage } from '../../controllers/payme/payIn/createPaymentPage';
import { updatePaymentStatus } from '../../controllers/payme/payIn/updatePaymentStatus';

export const payInRouter = commonRouter();

payInRouter.post('/update-payment-status', updatePaymentStatus);

payInRouter.get('/create-payment-page', createPaymentPage);