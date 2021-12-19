
import { commonRouter } from '../../../util';
import { createChargePaymentPage } from '../../controllers/payme/payIn/createChargePaymentPage';
import { createBuyerTokenPage } from '../../controllers/payme/payIn/createBuyerTokenPage';
import { updateTransactionStatus } from '../../controllers/payme/payIn/updateTransactionStatus';

export const payInRouter = commonRouter();

payInRouter.post('/update-transaction-status', updateTransactionStatus);

payInRouter.post('/create-buyer-token-page', createBuyerTokenPage);

payInRouter.post('/create-charge-payment-page', createChargePaymentPage);
