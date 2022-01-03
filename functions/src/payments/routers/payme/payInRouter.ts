
import { commonRouter } from '../../../util';
import { createBuyerTokenPage } from '../../controllers/payme/payIn/createBuyerTokenPage';
import { updateBuyerTokenStatus } from '../../controllers/payme/payIn/updateBuyerTokenStatus';

export const paymePayInRouter = commonRouter();

paymePayInRouter.post('/update-buyer-token-status', updateBuyerTokenStatus);

paymePayInRouter.post('/create-buyer-token-page', createBuyerTokenPage);
