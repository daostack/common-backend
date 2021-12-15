
import { commonRouter } from '../../../util';
import { createChargePaymentPage } from '../../controllers/payme/payIn/createChargePaymentPage';
import { createBuyerTokenPage } from '../../controllers/payme/payIn/createBuyerTokenPage';
import { updatePaymentStatus } from '../../controllers/payme/payIn/updatePaymentStatus';

export const payInRouter = commonRouter();

payInRouter.post('/update-payment-status', updatePaymentStatus);

payInRouter.post('/create-buyer-token-page', createBuyerTokenPage);

payInRouter.post('/create-charge-payment-page', createChargePaymentPage);
