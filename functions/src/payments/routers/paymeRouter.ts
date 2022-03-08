
import { commonRouter } from '../../util';
import { paymeListener } from '../controllers/payme/payOut/paymeListener';

import { createBuyerTokenPage } from '../controllers/payme/payIn/createBuyerTokenPage';
import { updateBuyerTokenStatus } from '../controllers/payme/payIn/updateBuyerTokenStatus';
import { updatePaymentStatus } from '../controllers/payme/payIn/updatePaymentStatus';

const paymePayInRouter = commonRouter();

paymePayInRouter.post('/update-buyer-token-status', updateBuyerTokenStatus);

paymePayInRouter.post('/update-payment-status', updatePaymentStatus);

paymePayInRouter.post('/create-buyer-token-page', createBuyerTokenPage);

export const paymeRouter = commonRouter();

paymeRouter.post('/listener', paymeListener);

paymeRouter.use('/payin', paymePayInRouter);
